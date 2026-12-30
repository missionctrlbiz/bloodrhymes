using System;
using System.IO;
using NAudio.Wave;
using System.Collections.Generic;
namespace Studio {
public class Beat {
 public string Path;
 public double Bpm=120, Down, Offset;
 public int Meter=4;
 public Dictionary<string,Cue> Cues=new Dictionary<string,Cue>();
}
public class Cue { public double Start, End; }
public class Transport : IWaveProvider, IDisposable {
 readonly object gate=new object();
 readonly byte[] pcm;
 public WaveFormat WaveFormat {get; private set;}
 public double Duration {get {return pcm.Length/(double)WaveFormat.AverageBytesPerSecond;}}
 public double Position {get {lock(gate) return cursor/(double)WaveFormat.AverageBytesPerSecond;}}
 int cursor,first,last,lead,step;
 WaveOutEvent device;
 public bool Active {get;private set;}
 public bool Loop;
 public double Estimate;
 public Transport(byte[] samples,WaveFormat format){
   WaveFormat=format; pcm=samples; last=pcm.Length;
   if(format.BitsPerSample!=16 || last<format.BlockAlign || last%format.BlockAlign!=0)throw new InvalidDataException("Expected 16-bit PCM.");
   Estimate=Detect();
 }
 public static Transport Open(string path){
   using(var r=new MediaFoundationReader(path))
   using(var buf=new MemoryStream()){
     var chunk=new byte[65536];int n;
     while((n=r.Read(chunk,0,chunk.Length))>0){
       if(buf.Length+n>268435456)throw new InvalidDataException("Beat exceeds 256 MB decoded.");
       buf.Write(chunk,0,n);
     }
     return new Transport(buf.ToArray(),r.WaveFormat);
   }
 }
 double Detect(){
   int size=WaveFormat.SampleRate/100*WaveFormat.BlockAlign;
   int count=Math.Min(9000,pcm.Length/size);
   if(count<400)return 0;
   var env=new double[count];double prev=0;
   for(int i=0;i<count;i++){
     double e=0;
     for(int j=i*size;j<(i+1)*size;j+=WaveFormat.BlockAlign*3)e+=Math.Abs((int)BitConverter.ToInt16(pcm,j));
     env[i]=Math.Max(0,e-prev);prev=e;
   }
   double best=0;int lag=0;
   for(int d=30;d<=100;d++){
     double score=0;for(int i=d;i<count;i++)score+=env[i]*env[i-d];
     if(score>best){lag=d;best=score;}
   }
   return lag==0?0:Math.Round(60.0*WaveFormat.SampleRate/(size/WaveFormat.BlockAlign)/lag,1);
 }
 int Bytes(double seconds){return (int)Math.Round(Math.Max(0,Math.Min(Duration,seconds))*WaveFormat.SampleRate)*WaveFormat.BlockAlign;}
 public void Seek(double s){lock(gate){cursor=Bytes(s);lead=0;}}
 public void Region(double a,double b,bool loop){
   lock(gate){first=Bytes(a);last=Bytes(b);Loop=loop && last>first;if(!Loop){first=0;last=pcm.Length;}}
 }
 public void Play(double bpm,int beats){
   lock(gate){
     if(cursor>=last || cursor<first)cursor=first;
     step=(int)Math.Round(60*WaveFormat.SampleRate/bpm);lead=step*beats;
     if(device==null){
       var d=new WaveOutEvent {DesiredLatency=80,NumberOfBuffers=3};
       try{d.Init(this);device=d;}catch{d.Dispose();throw;}
     }
     Active=true;
   }
   device.Play();
 }
 public void Pause(){Active=false;if(device!=null)device.Pause();}
 public int Read(byte[] buffer,int offset,int count){
   lock(gate){
     int end=offset+count;
     while(offset<end){
       if(lead>0){
         int phase=(step-lead%step)%step;
         short v=phase<600?(short)(9000*Math.Sin(phase*0.16)*(1-phase/600.0)):(short)0;
         for(int ch=0;ch<WaveFormat.Channels;ch++){buffer[offset++]=(byte)v;buffer[offset++]=(byte)(v>>8);}
         lead--;continue;
       }
       if(cursor>=last){
         if(Loop)cursor=first;
         else{Active=false;Array.Clear(buffer,offset,end-offset);break;}
       }
       int take=Math.Min(end-offset,last-cursor);
       Buffer.BlockCopy(pcm,cursor,buffer,offset,take);cursor+=take;offset+=take;
     }
     return count;
   }
 }
 public void Dispose(){if(device!=null){device.Dispose();device=null;}Active=false;}
}
}
