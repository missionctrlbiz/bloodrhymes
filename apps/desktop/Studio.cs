using System;
using System.IO;
using System.Linq;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using System.Windows.Input;
using System.Windows.Markup;
using System.Windows.Threading;
using System.Collections.Generic;
using System.Web.Script.Serialization;
using System.Runtime.InteropServices;
using System.Threading.Tasks;
using System.Threading;
using System.Text;
using System.Text.RegularExpressions;
using Microsoft.Win32;
using System.Globalization;
namespace Studio {
public class Section {
 public string Id=Guid.NewGuid().ToString("N"), Name="Verse 1", Link=Guid.NewGuid().ToString("N");
 public bool Folded;
 public int Caret;
}
public class Song {
 public List<string> Pad=new List<string>();
 public Dictionary<string,string> Overrides=new Dictionary<string,string>();
 public string Name="Untitled",Id=Guid.NewGuid().ToString("N");
 public List<Section> Parts=new List<Section>{new Section()};
 public Dictionary<string,string> Lyrics=new Dictionary<string,string>();
 public List<Beat> Beats=new List<Beat>();
 public int Part, Track;
 public List<string> Versions=new List<string>();
}
public class Library {
 public List<Song> Songs=new List<Song>{new Song()};
 public int Current;
 public bool Auto=true, Hints=true, Paper=false; public int Trigger=-1, Display=0;
}
class Engine {
 [DllImport("Phonetics.dll")] static extern ulong open_index(byte[] data,ulong length);
 [DllImport("Phonetics.dll")] static extern int lookup_index(ulong h,byte[] data,ulong length,int mode,[Out]byte[] output,ulong count);
 [DllImport("Phonetics.dll")] static extern byte close_index(ulong h);
 [DllImport("Phonetics.dll")] static extern int blood_thread_enter();
 [DllImport("Phonetics.dll")] static extern void blood_thread_leave();
 ulong handle;
 byte[] output=new byte[1048576];
 [DllImport("Phonetics.dll")] static extern ulong open_studio(byte[] dict,ulong dl,byte[] lex,ulong ll,byte[] custom,ulong cl);
 string current;
 public void Open(){blood_thread_enter();}
 public void Configure(string custom){
   if(current==custom && handle!=0)return;
   var data=File.ReadAllBytes("cmudict.dict");var lex=File.ReadAllBytes("wordnet.tsv");
   var bytes=Encoding.UTF8.GetBytes(custom+"\n");
   ulong next=open_studio(data,(ulong)data.Length,lex,(ulong)lex.Length,bytes,(ulong)bytes.Length);
   if(next==0)throw new Exception("Index unavailable");
   if(handle!=0)close_index(handle);handle=next;current=custom;
 }
 public void Close(){if(handle!=0)close_index(handle);blood_thread_leave();}
 public string Lookup(string s,int mode){
   if(handle==0)Configure("");
   if(String.IsNullOrWhiteSpace(s))return "[]";
   var bytes=Encoding.UTF8.GetBytes(s);
   int n=lookup_index(handle,bytes,(ulong)bytes.Length,mode,output,(ulong)output.Length);
   if(n<0)throw new Exception("Lookup failed: "+n);
   return n==0?"[]":Encoding.UTF8.GetString(output,0,n);
 }
}
partial class App {
 static JavaScriptSerializer json=new JavaScriptSerializer{MaxJsonLength=64000000};
 static string folder=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"BloodRhymes","Studio");
 string file=Path.Combine(folder,"library.json");
 Window w;
 Library lib;
 Song song {get{return lib.Songs[lib.Current];}}
 Section section {get{return song.Parts[song.Part];}}
 Beat beat {get{return song.Beats.Count==0?null:song.Beats[song.Track];}}
 TextBox editor;
 Dictionary<string,TextBox> boxes=new Dictionary<string,TextBox>();
 DispatcherTimer save=new DispatcherTimer{Interval=TimeSpan.FromMilliseconds(300)}, debounce=new DispatcherTimer{Interval=TimeSpan.FromMilliseconds(220)}, tick=new DispatcherTimer{Interval=TimeSpan.FromMilliseconds(45)};
 Transport audio;
 bool busy,dirty,sliding,focus,quit;
 string mode="Write";
 int generation, request;
 AutoResetEvent wake=new AutoResetEvent(false);
 Action<Engine> work;
 static Brush BrushOf(string s){return (Brush)new BrushConverter().ConvertFromString(s);}
 T Get<T>(string id){return (T)w.FindName(id);}
 TextBox T(string id){return Get<TextBox>(id);}
 Button B(string id){return Get<Button>(id);}
 bool On(string id){return Get<CheckBox>(id).IsChecked==true;}
 void Status(string s){Get<TextBlock>("Status").Text=s;}
 void Click(string id,Action a){B(id).Click+=(s,e)=>a();}
 Button Btn(string label,Action a,bool active=false){
   var b=new Button{Content=label};
   if(active){b.SetResourceReference(Control.BackgroundProperty,"br252831");b.FontWeight=FontWeights.SemiBold;}
   b.Click+=(s,e)=>a();return b;
 }
 static string Serialize(object x){return json.Serialize(x);}
 void Change(){if(busy)return;dirty=true;if(!save.IsEnabled)save.Start();}
 void Save(){
   save.Stop();if(!dirty)return;
   Directory.CreateDirectory(folder);
   File.WriteAllText(file+".tmp",Serialize(lib));
   if(File.Exists(file))File.Replace(file+".tmp",file,file+".bak");else File.Move(file+".tmp",file);
   dirty=false;if(beat!=null&&!File.Exists(beat.Path)){Status("Beat missing. Relink to restore its cues.");return;}Status("Saved locally");
 }
 void Load(){
   if(!File.Exists(file)){lib=new Library();return;}
   try{lib=json.Deserialize<Library>(File.ReadAllText(file));}
   catch{lib=json.Deserialize<Library>(File.ReadAllText(file+".bak"));File.Move(file,file+"."+DateTime.UtcNow.Ticks+".broken");dirty=true;}
 }
 static string Pick(string filter){
   var d=new OpenFileDialog{Filter=filter};return d.ShowDialog()==true?d.FileName:null;
 }
 string Lyrics(Section p){string v;return song.Lyrics.TryGetValue(p.Link,out v)?v:"";}
 string Full(){return String.Join("\r\n\r\n",song.Parts.Select(p=>"["+p.Name+"]\r\n"+Lyrics(p)));}
 void ListSongs(){
   var list=Get<ListBox>("Songs");list.Items.Clear();
   foreach(var s in lib.Songs){
     var title=s.Name.Length>21?s.Name.Substring(0,20)+"…":s.Name;
     if((s.Name+" "+String.Join(" ",s.Lyrics.Values)).IndexOf(T("Search").Text,StringComparison.OrdinalIgnoreCase)>=0){
       var row=Btn(title,()=>Switch(s),s==song);row.Width=174;row.HorizontalContentAlignment=HorizontalAlignment.Left;row.VerticalContentAlignment=VerticalAlignment.Center;list.Items.Add(row);
     }
   }
 }
 void Switch(Song s){
   lib.Current=lib.Songs.IndexOf(s);busy=true;T("TitleBox").Text=s.Name;ListSongs();
   var q=Get<ComboBox>("Queue");q.Items.Clear();
   foreach(var b in s.Beats)q.Items.Add(Path.GetFileName(b.Path));
   if(beat!=null)q.SelectedIndex=s.Track;
   busy=false;ResetExplore();ShowPart(s.Part);OpenBeat();Change();
 }
 void Parts(){
   var root=Get<StackPanel>("Parts");root.Children.Clear();
   foreach(var p in song.Parts){
     var b=Btn((p.Folded?"▸  ":"")+p.Name,()=>{ShowPart(song.Parts.IndexOf(p));Cue c;if(audio!=null&&beat.Cues.TryGetValue(p.Id,out c)){audio.Seek(c.Start);Region();}},p==section);
     b.HorizontalContentAlignment=HorizontalAlignment.Left;b.Height=38;
     root.Children.Add(b);
   }
 }
 void ShowPart(int index){
   busy=true;song.Part=index;Parts();T("Part").Text=section.Name;
   var host=Get<Grid>("CanvasHost");host.Children.Clear();
   var target=song;string key=section.Link;
   if(!boxes.TryGetValue(key,out editor)){
     var box=new TextBox{BorderThickness=new Thickness(0),Text=Lyrics(section),AcceptsReturn=true,TextWrapping=TextWrapping.Wrap,VerticalContentAlignment=VerticalAlignment.Top,VerticalScrollBarVisibility=ScrollBarVisibility.Auto,Background=Brushes.Transparent,UndoLimit=500};
     System.Windows.Automation.AutomationProperties.SetName(box,"Lyrics");
     box.TextChanged+=(s,e)=>{target.Lyrics[key]=box.Text;Change();Refresh();};
     box.SelectionChanged+=(s,e)=>{if(!busy&&editor==box){section.Caret=box.CaretIndex;Change();Refresh();}};
     box.AddHandler(ScrollViewer.ScrollChangedEvent,new ScrollChangedEventHandler((sender,e)=>{if(editor==box)Align();}));box.SizeChanged+=(sender,e)=>{if(editor==box)Align();};boxes[key]=editor=box;
   }
   TextBlock.SetLineHeight(editor,mode=="Perform"?48:36);editor.FontSize=mode=="Perform"?30:21;
   editor.IsReadOnly=false;
   editor.Visibility=section.Folded?Visibility.Collapsed:Visibility.Visible;
   B("Fold").Content=section.Folded?"Expand":"Fold";
   host.Children.Add(editor);editor.CaretIndex=Math.Min(editor.Text.Length,section.Caret);
   Region();
   CueFields();busy=false;Change();Refresh();
 }
 void Refresh(){
   if(busy||editor==null)return;
   HideChoices();Get<TextBlock>("Prompt").Visibility=editor.Text.Length==0&&!section.Folded?Visibility.Visible:Visibility.Collapsed;
   request++;debounce.Stop();debounce.Start();
   Get<TextBlock>("Stats").Text=Regex.Matches(editor.Text,@"\S+").Count+" words    ·    "+editor.Text.Split('\n').Length+" lines    ·    "+(song.Part+1)+" / "+song.Parts.Count+" sections";
 }
 void AddPart(bool linked){
   var p=new Section{Name=linked?section.Name:"Verse "+(song.Parts.Count+1)};
   if(linked)p.Link=section.Link;
   song.Parts.Insert(song.Part+1,p);ShowPart(song.Part+1);
 }
 void Move(int d){int i=song.Part+d;if(i<0||i>=song.Parts.Count)return;var p=section;song.Parts.Remove(p);song.Parts.Insert(i,p);ShowPart(i);}
 void Snapshot(){
   var saved=song.Versions;song.Versions=new List<string>();
   try{saved.Add(Serialize(song));if(saved.Count>15)saved.RemoveAt(0);}finally{song.Versions=saved;}
   Change();Save();Status("Snapshot saved   ·   "+saved.Count+" available");
 }
 void Restore(){
   var v=song.Versions;if(v.Count==0){Status("No snapshot saved for this song.");return;}
   if(MessageBox.Show("Restore the last snapshot as a new song?","BloodRhymes",MessageBoxButton.YesNo)!=MessageBoxResult.Yes)return;
   var copy=json.Deserialize<Song>(v.Last());copy.Name+=" · restored";copy.Id=Guid.NewGuid().ToString("N");
   var ids=copy.Parts.Select(p=>p.Link).Distinct().ToDictionary(k=>k,k=>Guid.NewGuid().ToString("N"));
   copy.Lyrics=copy.Lyrics.ToDictionary(p=>ids[p.Key],p=>p.Value);
   foreach(var p in copy.Parts)p.Link=ids[p.Link];
   lib.Songs.Add(copy);Switch(copy);
 }
 void NewSong(string text){
   var s=new Song();s.Lyrics[s.Parts[0].Link]=text;lib.Songs.Add(s);Switch(s);T("TitleBox").SelectAll();T("TitleBox").Focus();
 }
 void Mode(string value){
   mode=value;foreach(var n in new[]{"Write","Explore","Perform"})SelectButton(n,mode==n);
   Get<Border>("Nav").Visibility=focus?Visibility.Collapsed:Visibility.Visible;
   Get<Border>("Inspector").Visibility=focus||mode=="Perform"?Visibility.Collapsed:Visibility.Visible;
   Get<Border>("Inspector").Width=mode=="Explore"?415:376;
   TextBlock.SetLineHeight(editor,mode=="Perform"?48:36);editor.FontSize=mode=="Perform"?30:21;Visuals();Refresh();
 }
 void Worker(){
   var engine=new Engine();
   try{engine.Open();while(true){wake.WaitOne();if(quit)break;var job=Interlocked.Exchange(ref work,null);if(job!=null)try{job(engine);}catch(Exception error){w.Dispatcher.BeginInvoke(new Action(()=>Status("Lookup failed: "+error.Message)));}}}
   catch(Exception err){w.Dispatcher.BeginInvoke(new Action(()=>Status("Rhyme engine: "+err.Message)));}
   finally{engine.Close();}
 }
 void HideChoices(){Get<System.Windows.Controls.Primitives.Popup>("Suggestions").IsOpen=false;}
 void Accept(string word){
   HideChoices();editor.Focus();
   int start=editor.SelectionStart;
   var prefix=editor.SelectionLength==0&&start>0&&!Char.IsWhiteSpace(editor.Text[start-1])?" ":"";
   editor.SelectedText=prefix+word;editor.Select(start+prefix.Length+word.Length,0);
 }
 void Choices(){
   var list=Get<ListBox>("Choices");list.Items.Clear();
   foreach(var hit in hits)list.Items.Add(hit.entry.word);
   if(list.Items.Count==0||!editor.IsKeyboardFocused)return;
   list.SelectedIndex=0;
   var rect=editor.GetRectFromCharacterIndex(editor.CaretIndex);
   if(rect.IsEmpty)return;
   var pop=Get<System.Windows.Controls.Primitives.Popup>("Suggestions");pop.PlacementTarget=editor;pop.HorizontalOffset=rect.Left;pop.VerticalOffset=rect.Bottom+3;pop.IsOpen=true;
 }
 void Compare(){
   var view=T("Compare");if(view.Visibility==Visibility.Visible){view.Visibility=Visibility.Collapsed;return;}
   var menu=new ContextMenu();
   foreach(var other in lib.Songs){
     var item=new MenuItem{Header=other==song?"Current arrangement":other.Name};
     item.Click+=(s,e)=>{
       view.Text=String.Join("\r\n\r\n",other.Parts.Select(p=>"["+p.Name+"]\r\n"+(other.Lyrics.ContainsKey(p.Link)?other.Lyrics[p.Link]:"")));
       view.Visibility=Visibility.Visible;
     };
     menu.Items.Add(item);
   }
   menu.PlacementTarget=B("Split");menu.IsOpen=true;
 }
 static string Num(double v){return v.ToString("0.###",CultureInfo.InvariantCulture);}
 double Read(string name,double min,double max){
   double v;if(!Double.TryParse(T(name).Text,NumberStyles.Float,CultureInfo.InvariantCulture,out v)||Double.IsNaN(v)||v<min||v>max)throw new ArgumentException(name+" must be "+Num(min)+" to "+Num(max));
   return v;
 }
 void CueFields(){
   Cue c;
   if(beat==null||!beat.Cues.TryGetValue(section.Id,out c))c=new Cue();
   T("Start").Text=Num(c.Start);T("End").Text=Num(c.End);
 }
 void Region(){
   if(audio==null)return;
   Cue c;
   if(beat.Cues.TryGetValue(section.Id,out c))audio.Region(c.Start,c.End,On("Repeat"));
   else audio.Region(0,audio.Duration,false);
 }
 void Settings(){
   if(beat==null)return;
   beat.Bpm=Read("Bpm",20,360);beat.Meter=(int)Read("Meter",1,16);beat.Offset=Read("Offset",-2000,2000);beat.Down=Read("Down",0,36000);Change();
 }
 void Commit(bool bars){
   if(audio==null){Status("Add a beat first.");return;}
   Settings();double a=Read("Start",0,audio.Duration),b;
   if(bars){
     double bar=beat.Meter*60/beat.Bpm;
     a=Math.Max(0,beat.Down+Math.Round((a-beat.Down)/bar)*bar);b=a+4*bar;
   } else b=Read("End",0,audio.Duration+.001);
   if(b-a<.05||b>audio.Duration+.001){Status("Select a longer range inside the beat.");return;}
   beat.Cues[section.Id]=new Cue{Start=a,End=Math.Min(audio.Duration,b)};
   CueFields();Region();if(On("Repeat"))audio.Seek(a);Change();
 }
 async void OpenBeat(){
   int gen=++generation;
   if(audio!=null){audio.Dispose();audio=null;}
   Get<Slider>("Seek").Value=0;Get<TextBlock>("Clock").Text="00:00 / −00:00";
   Visible("Queue",beat!=null);Visible("Relink",beat!=null);
   if(beat==null)return;
   var chosen=beat;
   T("Bpm").Text=Num(chosen.Bpm==0?120:chosen.Bpm);T("Meter").Text=Num(chosen.Meter);T("Down").Text=Num(chosen.Down);T("Offset").Text=Num(chosen.Offset);CueFields();
   if(!File.Exists(chosen.Path)){Status("Beat missing. Relink to restore its cues.");return;}
   try{
     var loaded=await Task.Run(()=>Transport.Open(chosen.Path));
     if(gen!=generation||quit){loaded.Dispose();return;}
     audio=loaded;Get<Slider>("Seek").Maximum=audio.Duration;Region();
     if(chosen.Bpm==0){chosen.Bpm=audio.Estimate>0?audio.Estimate:120;T("Bpm").Text=Num(chosen.Bpm);Change();}
     Status("Ready · "+Path.GetFileName(chosen.Path)+"   /   estimated BPM "+Num(audio.Estimate));
   }catch(Exception e){if(gen==generation)Status("Beat unavailable · "+e.Message);}
 }
 void ImportBeat(bool relink){
   var path=Pick("Beats|*.mp3;*.wav;*.m4a;*.aac;*.flac;*.wma");if(path==null)return;
   if(relink&&beat!=null)beat.Path=path;
   else {song.Beats.Add(new Beat{Path=path,Bpm=0});song.Track=song.Beats.Count-1;}
   Switch(song);
 }
 void Play(){
   if(audio==null){Status("Choose + Add beat to import a local recording.");return;}
   if(audio.Active){audio.Pause();return;}
   Settings();Region();audio.Play(beat.Bpm,On("Count")?beat.Meter:0);
 }
 static string Time(double t){return ((int)t/60).ToString("00")+":"+((int)t%60).ToString("00");}
 void Follow(double pos){
   var found=song.Parts.Where(p=>beat.Cues.ContainsKey(p.Id)&&beat.Cues[p.Id].Start<=pos&&beat.Cues[p.Id].End>pos).OrderByDescending(p=>beat.Cues[p.Id].Start).FirstOrDefault();
   if(found!=null&&section!=found)ShowPart(song.Parts.IndexOf(found));
 }
 void Tick(){
   B("Play").Content=audio!=null&&audio.Active?"Ⅱ  Pause":"▶  Play";
   if(audio==null)return;
   var slider=Get<Slider>("Seek");
   if(slider.IsMouseCaptureWithin)return;
   double pos=Math.Max(0,Math.Min(audio.Duration,audio.Position-beat.Offset/1000));
   sliding=true;slider.Value=pos;sliding=false;
   Get<TextBlock>("Clock").Text=Time(pos)+" / −"+Time(audio.Duration-pos);
   if(mode=="Perform"&&audio.Active&&!audio.Loop)Follow(pos);
 }
 DateTime lastTap;int taps;double span;
 void Tap(){
   var now=DateTime.UtcNow;double d=(now-lastTap).TotalSeconds;lastTap=now;
   if(d>2){span=0;taps=0;return;}
   span+=d;taps++;T("Bpm").Text=Num(Math.Round(60*taps/span,1));Settings();
 }
 void Palette(){
   var menu=new ContextMenu();
   foreach(var n in new[]{"New","Import","ImportBeat","SaveVersion","Restore","FocusBtn","Find","Play","Export"}){
     var b=B(n);var item=new MenuItem{Header=b.Content};item.Click+=(s,e)=>b.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));menu.Items.Add(item);
   }
   menu.PlacementTarget=T("TitleBox");menu.Placement=System.Windows.Controls.Primitives.PlacementMode.Bottom;menu.IsOpen=true;
 }
 void Bind(){
   using(var stream=typeof(App).Assembly.GetManifestResourceStream("Studio.xaml"))w=(Window)XamlReader.Load(stream);
   using(var icon=typeof(App).Assembly.GetManifestResourceStream("favicon.ico"))w.Icon=System.Windows.Media.Imaging.BitmapFrame.Create(icon,System.Windows.Media.Imaging.BitmapCreateOptions.None,System.Windows.Media.Imaging.BitmapCacheOption.OnLoad);
   Load();BindExplore();
   Click("Timing",()=>{bool open=!Get<WrapPanel>("CueTools").IsVisible;Visible("CueTools",open);B("Timing").Content=open?"Timing  ▴":"Timing  ▾";});
   foreach(string key in new[]{"Anchor","Search"}){
     T(key).TextChanged+=(sender,args)=>Visible(key+"Cue",T(key).Text.Length==0);
   }
   save.Tick+=(s,e)=>Save();tick.Tick+=(s,e)=>Tick();debounce.Tick+=(s,e)=>Suggest(false);
   foreach(var n in new[]{"Write","Explore","Perform"})Click(n,()=>{focus=false;Mode(n);});
   Click("FocusBtn",()=>{focus=!focus;Mode(mode);});
   Click("OptionsBtn",()=>{var p=Get<System.Windows.Controls.Primitives.Popup>("OptionsPopup");p.PlacementTarget=B("OptionsBtn");p.IsOpen=!p.IsOpen;});
   Click("New",()=>NewSong(""));Click("Import",()=>{var f=Pick("Text|*.txt;*.md;*.lrc");if(f!=null)NewSong(File.ReadAllText(f));});
   Click("SaveVersion",Snapshot);Click("Restore",Restore);
   Click("Export",()=>{var d=new SaveFileDialog{Filter="Text|*.txt"};if(d.ShowDialog()==true)File.WriteAllText(d.FileName,Full());});
   Click("Add",()=>AddPart(false));Click("Reuse",()=>AddPart(true));Click("Up",()=>Move(-1));Click("Below",()=>Move(1));
   Click("Fold",()=>{section.Folded=!section.Folded;ShowPart(song.Part);});
   Click("Split",Compare);
   T("TitleBox").TextChanged+=(s,e)=>{if(!busy){song.Name=T("TitleBox").Text;ListSongs();Change();}};
   T("Search").TextChanged+=(s,e)=>ListSongs();
   T("Part").TextChanged+=(s,e)=>{if(!busy){section.Name=T("Part").Text;Parts();Change();}};
   T("Anchor").KeyDown+=(s,e)=>{if(e.Key==Key.Enter)Suggest(true);};
   Click("Find",()=>Suggest(true));
   Click("Play",Play);Click("ImportBeat",()=>ImportBeat(false));Click("Relink",()=>ImportBeat(true));
   Click("Tap",Tap);Click("Mark",()=>{if(audio!=null)T("Start").Text=Num(audio.Position);});
   Click("Finish",()=>{if(audio!=null){T("End").Text=Num(audio.Position);Commit(false);}});
   Click("Apply",()=>Commit(false));Click("Bars",()=>Commit(true));
   Get<CheckBox>("Repeat").Click+=(s,e)=>Region();
   Get<ComboBox>("Queue").SelectionChanged+=(s,e)=>{if(!busy){song.Track=Get<ComboBox>("Queue").SelectedIndex;OpenBeat();Change();}};
   Get<Slider>("Seek").ValueChanged+=(s,e)=>{if(!sliding&&audio!=null){audio.Seek(e.NewValue);Follow(e.NewValue);Region();}};
   w.Deactivated+=(s,e)=>HideChoices();
   var choices=Get<ListBox>("Choices");choices.PreviewMouseLeftButtonUp+=(s,e)=>{if(choices.SelectedItem!=null)Accept((string)choices.SelectedItem);};
   w.PreviewKeyDown+=(s,e)=>{
     if(Get<System.Windows.Controls.Primitives.Popup>("Suggestions").IsOpen){
       e.Handled=true;
       if(e.Key==Key.Down){choices.SelectedIndex=Math.Min(choices.Items.Count-1,choices.SelectedIndex+1);choices.ScrollIntoView(choices.SelectedItem);return;}
       if(e.Key==Key.Up){choices.SelectedIndex=Math.Max(0,choices.SelectedIndex-1);choices.ScrollIntoView(choices.SelectedItem);return;}
       if(e.Key==Key.Enter||e.Key==Key.Tab){Accept((string)choices.SelectedItem);return;}
       HideChoices();if(e.Key==Key.Escape){Dismiss();return;}e.Handled=false;
     }
     if(e.Key==Key.F5)Play();
     else if(e.Key==Key.Escape){focus=false;Mode(mode);Dismiss();}
     else if(Keyboard.Modifiers==ModifierKeys.Control&&e.Key==Key.Space)Suggest(true,true);
     else if(Keyboard.Modifiers==ModifierKeys.Control&&e.Key==Key.K)Palette();
     else if(Keyboard.Modifiers==ModifierKeys.Control&&e.Key==Key.S)Snapshot();
     else return;
     e.Handled=true;
   };
   w.Closing+=(s,e)=>{try{Save();}catch(Exception err){e.Cancel=true;Status(err.Message);return;}quit=true;wake.Set();if(audio!=null)audio.Dispose();};
   Switch(song);Mode("Write");
 }
 [STAThread] static int Main(string[] args){
   Directory.SetCurrentDirectory(AppDomain.CurrentDomain.BaseDirectory);
   try{
     var app=new Application();
     if(args.Length>0&&args[0]=="--test"){folder=Path.Combine(Path.GetTempPath(),Guid.NewGuid().ToString());return new App().Test();}
     bool created;
     using(var mutex=new Mutex(true,@"Local\BloodRhymesStudio02",out created)){
     if(!created){MessageBox.Show("BloodRhymes is already open.");return 0;}
     var demo=new App();demo.Bind();
     app.DispatcherUnhandledException+=(s,e)=>{demo.Status(e.Exception.Message);e.Handled=true;};
     new Thread(demo.Worker){IsBackground=true}.Start();demo.tick.Start();
     return app.Run(demo.w); }
   }catch(Exception err){File.WriteAllText(Path.Combine(Path.GetTempPath(),"BloodRhymes-error.log"),err.ToString());return 1;}
 }
 void Check(bool ok,string label){if(!ok)throw new Exception(label);}
 [DllImport("winmm.dll",EntryPoint="waveOutGetNumDevs")] static extern uint Devices();
 int Test(){
   Bind();editor.Text="Ọmọ 🎤 français\r\nNight\r\nLight";editor.CaretIndex=4;
   string original=editor.Text;AddPart(true);Check(editor.Text==original,"linked");
   song.Beats.Add(new Beat{Path="missing.wav"});beat.Cues[section.Id]=new Cue{Start=8,End=16};
   Move(-1);Snapshot();Save();Load();Check(beat.Cues[section.Id].Start==8&&Lyrics(section)==original,"restore");
   var engine=new Engine();engine.Open();
   engine.Configure("");
   var timer=System.Diagnostics.Stopwatch.StartNew();
   for(int i=0;i<100;i++)Check(engine.Lookup("night",0).Contains("AY1 T"),"lookup");
   var ms=timer.ElapsedMilliseconds;VerifyExplore(engine);
   Check(engine.Lookup(original,3).Contains("unknown"),"analysis");
   engine.Close();
   var pcm=new byte[48000*9*2];
   for(int i=0;i<18;i++)pcm[i*48000+1]=90;
   using(var test=new Transport(pcm,new NAudio.Wave.WaveFormat(48000,16,1))){
     Check(test.Estimate==120,"tempo");test.Region(.5,8.5,true);test.Seek(.5);
     byte[] block=new byte[3072];for(int i=0;i<5000;i++){
       test.Read(block,0,block.Length);
       for(int j=0;j<block.Length;j++)Check(block[j]==pcm[48000+(i*block.Length+j)%768000],"drift");
     }
   }
   w.Width=1250;w.Height=800;w.Left=-14000;w.Top=-14000;w.ShowInTaskbar=false;w.ShowActivated=false;w.WindowStartupLocation=WindowStartupLocation.Manual;w.Show();w.UpdateLayout();
   T("Anchor").Text="night";
   var worker=new Thread(Worker){IsBackground=true};worker.Start();Suggest(true);
   var until=DateTime.UtcNow.AddSeconds(60);
   while(Get<WrapPanel>("Results").Children.Count==0&&DateTime.UtcNow<until){
     var frame=new DispatcherFrame();
     w.Dispatcher.BeginInvoke(DispatcherPriority.Background,new Action(()=>frame.Continue=false));
     Dispatcher.PushFrame(frame);Thread.Sleep(15);
   }
   Check(Get<WrapPanel>("Results").Children.Count>0,"background suggestions");
   Check(Get<StackPanel>("Analysis").Children.Count==3,"analysis line count");
   Check(Get<WrapPanel>("Inline").Children.Count==4,"suggestion strip");
   var previous=editor.Text;editor.Select(0,3);Accept("New");Check(editor.Text.StartsWith("New"),"accept selection");editor.Undo();Check(editor.Text==previous,"undo");
   var firstBeat=beat;var secondBeat=new Beat{Path="alternate.wav"};song.Beats.Add(secondBeat);song.Track=1;
   Check(beat.Cues.Count==0,"track isolation");
   secondBeat.Cues[song.Parts[1].Id]=new Cue{Start=0,End=3};Follow(1);
   Check(song.Part==1,"cue follows seek");song.Track=0;ShowPart(0);Check(beat==firstBeat&&beat.Cues[section.Id].Start==8,"restore cues");
   string wave=Path.Combine(folder,"silent.wav");
   using(var writer=new NAudio.Wave.WaveFileWriter(wave,new NAudio.Wave.WaveFormat(44100,16,2))){
     byte[] silence=new byte[44100*4*3];writer.Write(silence,0,silence.Length);
   }
   string playback="no output device";
   using(var live=Transport.Open(wave)){
     Check(Math.Abs(live.Duration-3)<.02,"decode");
     if(Devices()>0){
       live.Play(120,0);Thread.Sleep(250);double pos=live.Position;
       editor.AppendText(" ");Thread.Sleep(250);
       Check(live.Position>pos&&live.Active,"playback during edit");live.Pause();playback="live silent playback passed";
     }
   }
   Capture("studio-test");
   Check(w.Icon!=null,"window icon");
   lib.Paper=true;Theme();Mode("Explore");Tab("Map",false);
   Navigate("echo");
   until=DateTime.UtcNow.AddSeconds(30);
   while(packet==null&&DateTime.UtcNow<until){
     var frame=new DispatcherFrame();
     w.Dispatcher.BeginInvoke(DispatcherPriority.Background,new Action(()=>frame.Continue=false));
     Dispatcher.PushFrame(frame);Thread.Sleep(15);
   }
   Check(packet!=null&&packet.term=="echo"&&hits.Count>0,"background map navigation");
   Capture("studio-map");
   Favorite("echo");song.Overrides["zyxword"]="N AY1 T";Save();Load();
   Check(song.Pad.Contains("echo")&&song.Overrides["zyxword"]=="N AY1 T"&&lib.Paper,"song preferences");
   File.WriteAllText("../studio-test.txt","PASS 100 warm queries: "+ms+" ms, WordNet, compound, fit, song pad and overrides, 20 loops, 120 BPM, Unicode, linked sections, recovery, decoded WAV, "+playback);w.Close();worker.Join(2000);return 0;
 }
 void Capture(string name){
   w.UpdateLayout();
   var bitmap=new System.Windows.Media.Imaging.RenderTargetBitmap((int)w.ActualWidth,(int)w.ActualHeight,96,96,PixelFormats.Pbgra32);
   bitmap.Render(w);var png=new System.Windows.Media.Imaging.PngBitmapEncoder();png.Frames.Add(System.Windows.Media.Imaging.BitmapFrame.Create(bitmap));
   using(var f=File.Create("../"+name+".png"))png.Save(f);

 }
}
}