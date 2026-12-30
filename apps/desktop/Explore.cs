using System;
using System.IO;
using System.Linq;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using System.Collections.Generic;
using System.Threading;
using System.Text.RegularExpressions;
using System.Windows.Threading;
namespace Studio {
partial class App {
 // Public fields populated by JavaScriptSerializer from the Blood API.
#pragma warning disable 0649
 public class Entry { public string word,phones,stress,tail; }
 public class Hit { public Entry entry; public string kind,why,matched,uncertainty; public int syllables; }
 public class Token { public string word,clean,phones,relation,family; public int group,repeats; }
 public class Line { public int line,syllables,group,bars,breaths,density,repeats,internal_count; public string family,stress,why,end_relation; public Token[] spans; public string[] unknown; }
 public class Sense {public string id,pos,definition,term; public string[] synonyms,antonyms;}
 public class Edge {public string term,relation,detail;}
 public class Packet {public string term,active_sense;public Sense[] senses,idioms; public Edge[] edges; public Hit[] pronunciations;}
#pragma warning restore 0649
 List<Hit> hits=new List<Hit>();
 List<Line> lines=new List<Line>();
 readonly Stack<string> trail=new Stack<string>();
 string pane="Rhymes",pin="",anchor="",sense="";
 bool fits,listing,setting;
 int page;
 Packet packet;
 Hit picked;
 ComboBox Combo(string n){return Get<ComboBox>(n);}
 void Text(string n,string value){Get<TextBlock>(n).Text=value;}
 void Visible(string n,bool show){Get<UIElement>(n).Visibility=show?Visibility.Visible:Visibility.Collapsed;}
 void SelectButton(string n,bool selected){
   var b=B(n);
   if(selected){b.SetResourceReference(Control.BackgroundProperty,"br252831");b.SetResourceReference(Control.ForegroundProperty,"brFF9B92");b.FontWeight=FontWeights.SemiBold;}
   else {b.ClearValue(Control.FontWeightProperty);b.ClearValue(Control.BackgroundProperty);b.ClearValue(Control.ForegroundProperty);}
 }
 void Theme(){
   string markup;
   using(var stream=new StreamReader(typeof(App).Assembly.GetManifestResourceStream("Studio.xaml")))markup=stream.ReadToEnd();
   foreach(Match match in Regex.Matches(markup,@"br([0-9A-F]{6})").Cast<Match>().GroupBy(m=>m.Value).Select(g=>g.First())){
     string c="#"+match.Groups[1].Value;
     var col=(Color)ColorConverter.ConvertFromString(c);
     if(lib.Paper){
       if(match.Value=="br7C9CFF")c="#374FA1";
       else if(match.Value=="brD88CFF")c="#7941A4";
       else if(match.Value=="brF2A679")c="#914F01";
       else if(col.R<65&&col.G<65)c=col.R<20?"#FAF9F6":col.R<30?"#FFFFFF":col.R<42?"#EEECE8":"#D9D6D0";
       else if(col.R<100)c="#F7D6D0";
       else if(col.R>210&&col.G<180)c="#A82627";
       else if(col.G>col.R+25)c="#166754";
       else c=col.R>200?"#18191D":"#505564";
     }
     w.Resources[match.Value]=BrushOf(c);
   }
   B("ThemeBtn").Content=lib.Paper?"☀ Paper":"☾ Dark";
 }
 void Visuals(){
   bool show=lib.Hints&&mode!="Perform"&&!focus;
   foreach(var id in new[]{"GutterBorder","TokenBar","LayerSettings","InlineRow","VerseSummary","FamilyChips"})Visible(id,show);
   Visible("TokenBar",show&&mode=="Explore");
   B("HintsBtn").Content=lib.Hints?"Hints: On":"Hints: Off";
   Visible("WhyCard",On("ShowWhy")&&picked!=null);
   if(!show)HideChoices();
 }
 void ResetExplore(){
   foreach(var n in new[]{"PadInput","OvrWord","OvrLike","OvrPhones"})T(n).Clear();
   pin=sense=anchor="";trail.Clear();packet=null;page=0;
   T("Anchor").Clear();Visible("PinChip",false);Dismiss();Pad();Tab("Rhymes",false);
   Get<StackPanel>("DictPanel").Children.Clear();Get<Canvas>("MapCanvas").Children.Clear();
   Get<ListBox>("MapList").Items.Clear();Text("MapCrumbs","");Text("MapDetail","");
   setting=true;Combo("SenseBox").Items.Clear();setting=false;
 }
 void Dismiss(){
   request++;debounce.Stop();HideChoices();hits.Clear();picked=null;
   Get<WrapPanel>("Inline").Children.Clear();Get<WrapPanel>("Results").Children.Clear();
   Visible("DismissInline",false);Visible("WhyCard",false);Text("Hint","Select a word or enter a phrase above.");
 }
 void Tab(string name,bool run=true){
   pane=name;
   foreach(string k in new[]{"Rhymes","Map","Dict","Pad"}){Visible("Pane"+k,name==k);SelectButton("Tab"+k+"Btn",name==k);}
   if(run&&name!="Pad")Suggest(true);
 }
 void BindExplore(){
   Theme();
   Combo("TriggerMode").SelectedIndex=lib.Trigger<0?(lib.Auto?2:1):lib.Trigger;
   Combo("DisplayMode").SelectedIndex=lib.Display;
   Click("ThemeBtn",()=>{lib.Paper=!lib.Paper;Theme();DrawLines();Change();Suggest(true);});
   Click("HintsBtn",()=>{lib.Hints=!lib.Hints;Dismiss();Visuals();Change();Refresh();});
   Click("DismissInline",Dismiss);
   foreach(var n in new[]{"Rhymes","Map","Dict","Pad"})Click("Tab"+n+"Btn",()=>Tab(n));
   foreach(var n in new[]{"Families","Internal","Syllables","Stress","Markers","Density","Repeats"})
      Get<CheckBox>("Tog"+n).Click+=(s,e)=>DrawLines();
   foreach(var n in new[]{"AvoidChk","PhrasesChk","VocabChk"})Get<CheckBox>(n).Click+=(s,e)=>Suggest(true);
   Get<CheckBox>("ShowWhy").Click+=(s,e)=>Visuals();
   foreach(var n in new[]{"TriggerMode","DisplayMode","RelMode","StrictBox","SylFilter"})
      Combo(n).SelectionChanged+=(s,e)=>{
         lib.Trigger=Combo("TriggerMode").SelectedIndex;lib.Display=Combo("DisplayMode").SelectedIndex;Change();
         if(n=="TriggerMode"){Dismiss();Refresh();}else Suggest(true);
      };
   foreach(var n in new[]{"StressBox","BeatSylBox","MeaningBox"})T(n).KeyDown+=(s,e)=>{if(e.Key==System.Windows.Input.Key.Enter)Suggest(true);};
   Click("ModeRhymesBtn",()=>{fits=false;Suggest(true);});
   Click("ModeFitsBtn",()=>{fits=true;Suggest(true);});
   Click("PinAnchorBtn",()=>Pin(editor.SelectionLength>0?editor.SelectedText:T("Anchor").Text.Trim()==""?anchor:T("Anchor").Text));
   Click("ClearPinBtn",()=>Pin(""));
   Click("WhyInsertBtn",()=>{if(picked!=null)Accept(picked.entry.word);});
   Click("WhyPinBtn",()=>{if(picked!=null)Favorite(picked.entry.word);});
   Click("WhyMapBtn",()=>{if(picked!=null)Navigate(picked.entry.word);});
   Click("MapPinBtn",()=>Favorite(anchor));Click("MapBackBtn",()=>{if(trail.Count>0)Navigate(trail.Pop(),false);});
   Click("MapViewBtn",()=>{listing=!listing;Map();});Click("MapMoreBtn",()=>{page++;Map();});
   Combo("SenseBox").SelectionChanged+=(s,e)=>{
     int i=Combo("SenseBox").SelectedIndex;
     if(!setting&&packet!=null&&i>=0&&i<packet.senses.Length){sense=packet.senses[i].id;page=0;Suggest(true);}
   };
   Click("AddPadBtn",()=>{Favorite(T("PadInput").Text);T("PadInput").Clear();});
   Click("SaveOvrBtn",()=>Override(false));Click("DelOvrBtn",()=>Override(true));
   Click("DeriveOvrBtn",()=>Suggest(true,false,Clean(T("OvrLike").Text)));
   Get<ListBox>("Choices").SelectionChanged+=(s,e)=>{
     int i=Get<ListBox>("Choices").SelectedIndex;if(i>=0&&i<hits.Count)Text("PopupWhy",hits[i].why);
   };
 }
 string Clean(string s){return Regex.Replace(s.Trim(),@"[\r\n\t=]+"," ");}
 void Pin(string value){
   pin=Clean(value);Text("PinChipText",pin);Visible("PinChip",pin!="");T("Anchor").Text=pin;Suggest(true);
 }
 void Favorite(string word){
   word=Clean(word);if(word==""||song.Pad.Contains(word))return;
   song.Pad.Add(word);Pad();Change();Status("Saved to this song’s pad.");
 }
 void Pad(){
   var list=Get<WrapPanel>("PadList");list.Children.Clear();
   foreach(var item in song.Pad){
      list.Children.Add(Btn(item,()=>Accept(item)));
      list.Children.Add(Btn("×",()=>{song.Pad.Remove(item);Pad();Change();}));
   }
   B("TabPadBtn").Content="Saved · "+song.Pad.Count;
   var o=Get<StackPanel>("OvrList");o.Children.Clear();
   foreach(var row in song.Overrides)o.Children.Add(Btn(row.Key+"   "+row.Value,()=>{T("OvrWord").Text=row.Key;T("OvrPhones").Text=row.Value;}));
 }
 void Override(bool remove){
   var word=T("OvrWord").Text.Trim().ToLowerInvariant();
   var phones=Regex.Replace(T("OvrPhones").Text.Trim().ToUpperInvariant(),@"\s+"," ");
   if(!Regex.IsMatch(word,@"^[\p{L}][\p{L}'-]*$")){Status("Enter a single word.");return;}
   if(remove)song.Overrides.Remove(word);
   else {
     if(!Regex.IsMatch(phones,"[012]")||phones.Split(' ').Any(p=>!Regex.IsMatch(p,@"^(?:(AA|AE|AH|AO|AW|AY|EH|ER|EY|IH|IY|OW|OY|UH|UW)[012]|B|CH|D|DH|F|G|HH|JH|K|L|M|N|NG|P|R|S|SH|T|TH|V|W|Y|Z|ZH)$"))){
       Status("Use ARPAbet phones with a stress digit on each vowel, e.g. N AY1 T.");return;
     }
     song.Overrides[word]=phones;
   }
   Change();Pad();T("Anchor").Text=word;Suggest(true);Status("Updating this song’s pronunciations…");
 }

 int CurrentLine(){return editor.Text.Take(editor.SelectionStart).Count(c=>c=='\n');}
 void Align(){
   if(editor==null||!editor.IsVisible)return;
   var rows=Get<StackPanel>("GutterPanel").Children;
   int start=0;string body=editor.Text;
   foreach(FrameworkElement row in rows){
     int end=body.IndexOf('\n',start);
     var a=editor.GetRectFromCharacterIndex(start);
     var b=editor.GetRectFromCharacterIndex(end<0?body.Length:end+1);
     if(!a.IsEmpty&&!b.IsEmpty)row.Height=Math.Max(1,(end<0?b.Bottom:b.Top)-a.Top);
     if(end<0)break;start=end+1;
   }
   Get<ScrollViewer>("GutterScroll").ScrollToVerticalOffset(editor.VerticalOffset);
 }
 Brush Accent(int group){
   string[] colors=lib.Paper?new[]{"#A52834","#166754","#485DA6","#914F01"}:new[]{"#FF958D","#75DFC3","#A5B6FF","#FFCE78"};
   return BrushOf(colors[Math.Max(0,group)%4]);
 }
 void DrawLines(){
   var gutter=Get<StackPanel>("GutterPanel");var analysis=Get<StackPanel>("Analysis");
   var strip=Get<WrapPanel>("TokenStrip");var families=Get<WrapPanel>("FamilyChips");
   foreach(Panel p in new Panel[]{gutter,analysis,strip,families})p.Children.Clear();
   int index=CurrentLine();Text("LineBadge","Line "+(index+1));
   var seen=new HashSet<string>();
   foreach(var l in lines){
     string label=l.line+"  "+(On("TogFamilies")?l.family:"")+(On("TogSyllables")?"  "+l.syllables+"s":"");
     string info=label+(On("TogStress")?"  "+l.stress:"")+(On("TogInternal")?"  internal "+l.internal_count:"")+
       (On("TogMarkers")?"  | "+l.bars+" / "+l.breaths:"")+(On("TogDensity")?"  density "+l.density:"")+(On("TogRepeats")?"  repeats "+l.repeats:"");
     var row=new TextBlock{Text=label,ToolTip=info+"\n"+l.why,FontSize=12};
     if(On("TogFamilies")&&!String.IsNullOrEmpty(l.family))row.Foreground=Accent(l.group);
     gutter.Children.Add(row);
     analysis.Children.Add(new TextBlock{Text=info,ToolTip=info+"\n"+l.why,FontSize=11,TextTrimming=TextTrimming.CharacterEllipsis});
     var tokens=l.spans??new Token[0];
     if(tokens.Length>0&&On("TogFamilies")&&!String.IsNullOrEmpty(l.family)&&seen.Add(l.family)){
       var end=tokens.Last().clean;var chip=Btn(l.family+" · "+end,()=>Pin(end));chip.Foreground=Accent(l.group);families.Children.Add(chip);
     }
     if(l.line!=index+1)continue;
     foreach(var t in tokens){
       var b=Btn(t.word,()=>Pin(t.clean));b.Padding=new Thickness(5,2,5,2);b.ToolTip=t.phones+"  "+t.relation;
       if(On("TogInternal")&&!String.IsNullOrEmpty(t.family))b.Foreground=Accent(t.group);
       strip.Children.Add(b);
     }
   }
   Align();
 }
 void Suggest(bool manual,bool caret=false,string derive=null){
   debounce.Stop();if(editor==null)return;
   int id=++request;HideChoices();
   string body=editor.Text,prior=body.Substring(0,editor.SelectionStart);
   string word=caret&&editor.SelectionLength>0?Clean(editor.SelectedText):Clean(T("Anchor").Text);
   if(word=="")word=Clean(editor.SelectedText);
   if(word=="")word=pin;
   if(word==""){
     int pos=prior.LastIndexOf('\n');
     var words=Regex.Matches(pos<0||caret?prior:prior.Substring(0,pos),@"[\p{L}'-]+");
     if(words.Count>0)word=words[words.Count-1].Value;
   }
   if(word!=anchor){
     sense="";page=0;hits.Clear();RenderHits(0);
     if(pane=="Map"||pane=="Dict"){packet=null;Map();Text("MapDetail","Looking up "+word+"…");}
   }
   if(manual&&word!=""&&pane!="Pad")Text("Hint","Looking up "+word+"…");
   anchor=word;
   bool automatic=Combo("TriggerMode").SelectedIndex==2&&lib.Hints&&!focus&&mode!="Perform"&&!section.Folded;
   bool search=word!=""&&(manual||automatic)&&(!caret||lib.Trigger!=0);
   bool map=word!=""&&(pane=="Map"||pane=="Dict");
   string mapQuery="term="+word+"\tsense="+sense+"\tlimit=36";
   int syl=Combo("SylFilter").SelectedIndex,target,meter,index=CurrentLine();
   if(!Int32.TryParse(T("Meter").Text,out meter)||meter<1||meter>32)meter=4;
   if(!Int32.TryParse(T("BeatSylBox").Text,out target)||target<1||target>99)target=0;
   string rel=fits?"fits":((ComboBoxItem)Combo("RelMode").SelectedItem).Content.ToString();
   string query="anchor="+word+"\tmode="+rel+"\tstrictness="+(Combo("StrictBox").SelectedIndex+1)+
     "\tmin_syl="+syl+"\tmax_syl="+(syl==0||syl==4?99:syl)+"\tstress="+Clean(T("StressBox").Text)+
     "\tphrases="+(On("PhrasesChk")?1:0)+"\tmeaning="+Clean(T("MeaningBox").Text)+
     "\tavoid="+(On("AvoidChk")?String.Join(",",Regex.Matches(body.ToLowerInvariant(),@"[\p{L}'-]+").Cast<Match>().Select(m=>m.Value).Distinct()):"")+
     "\tvocab="+(On("VocabChk")?String.Join(",",song.Pad):"")+"\tlimit=24";
   string custom=String.Join("\n",song.Overrides.Select(o=>o.Key+" "+o.Value));
   SelectButton("ModeFitsBtn",fits);SelectButton("ModeRhymesBtn",!fits);
   Interlocked.Exchange(ref work,engine=>{
     engine.Configure(custom);
     var parser=new System.Web.Script.Serialization.JavaScriptSerializer();
     var data=parser.Deserialize<List<Line>>(engine.Lookup(body.Replace("\r\n","\n"),3));
     int remaining=target>0?target:Math.Max(1,2*meter-(index<data.Count?data[index].syllables:0));
     var results=search?parser.Deserialize<List<Hit>>(engine.Lookup(query+"\ttarget_syl="+(rel=="fits"?remaining:0),5)):new List<Hit>();
     string raw=map?engine.Lookup(mapQuery,4):"[]";
     var result=raw.StartsWith("{")?parser.Deserialize<Packet>(raw):null;
     var source=derive==null?null:parser.Deserialize<Hit[]>(engine.Lookup(derive,2)).FirstOrDefault();
     w.Dispatcher.BeginInvoke(new Action(()=>{
       if(id!=request)return;
       lines=data;DrawLines();hits=results;RenderHits(remaining);
       if(pane=="Map"||pane=="Dict"){packet=result;Map();}
       if(manual&&pane=="Rhymes")Get<ScrollViewer>("PaneRhymes").ScrollToTop();
       if(derive!=null){if(source==null)Status("No pronunciation found.");else T("OvrPhones").Text=source.entry.tail;}
       if((caret&&lib.Hints&&!focus&&mode!="Perform")||(automatic&&!manual&&prior.Length>0&&Char.IsWhiteSpace(prior.Last())))Choices();
     }));
   });wake.Set();
 }
 void RenderHits(int remaining){
   var results=Get<WrapPanel>("Results");var strip=Get<WrapPanel>("Inline");
   results.Children.Clear();strip.Children.Clear();picked=null;Visible("WhyCard",false);
   Text("Hint",anchor==""?"Select a word or enter a phrase above.":anchor+(hits.Count==0&&!lib.Hints?" · Press Find to search":" · "+hits.Count+" matches")+(fits?" · target "+remaining+" syllables":""));
   Text("PopupHeader","Suggestions for "+anchor);
   foreach(var h in hits){
     string word=h.entry.word;
     var b=Btn(word,()=>{
       if(!On("ShowWhy")){Accept(word);return;}
       picked=h;Text("WhyWord",word+" · "+h.kind);Text("WhyReason",h.why);
       Text("WhyUncertain",h.matched+"  "+h.uncertainty);Visible("WhyCard",true);
     });b.ToolTip=h.why;b.SetResourceReference(Control.BackgroundProperty,"br20232B");b.Margin=new Thickness(3);results.Children.Add(b);
     if(lib.Display==0&&strip.Children.Count<4){var item=Btn(word,()=>Accept(word));item.ToolTip=h.why;strip.Children.Add(item);}
   }
   Visible("DismissInline",strip.Children.Count>0);
 }

 void Navigate(string term,bool push=true){
   if(push&&anchor!="")trail.Push(anchor);
   T("Anchor").Text=term;sense="";page=0;Tab("Map");
 }
 TextBlock Paragraph(string label){
   return new TextBlock{Text=label,TextWrapping=TextWrapping.Wrap,Margin=new Thickness(4,5,4,5)};
 }
 void Map(){
   var canvas=Get<Canvas>("MapCanvas");var list=Get<ListBox>("MapList");
   var dict=Get<StackPanel>("DictPanel");var box=Combo("SenseBox");
   canvas.Children.Clear();list.Items.Clear();dict.Children.Clear();
   Visible("MapCanvasBox",!listing);Visible("MapList",listing);
   B("MapViewBtn").Content=listing?"Graph":"List view";
   Text("MapCrumbs",String.Join(" › ",trail.Reverse().Concat(new[]{anchor})));
   B("MapBackBtn").IsEnabled=trail.Count>0;
   setting=true;box.Items.Clear();
   var senses=packet==null?new Sense[0]:packet.senses;
   var edges=packet==null?new Edge[0]:packet.edges;
   B("MapMoreBtn").IsEnabled=edges.Length>8&&!listing;
   if(packet!=null)foreach(var h in packet.pronunciations)dict.Children.Add(Paragraph(h.entry.word+" · "+h.entry.phones));
   if(senses.Length==0)dict.Children.Add(Paragraph("No offline definition found."));
   foreach(var s in senses){
     box.Items.Add(s.pos+" · "+s.definition);
     if(packet.active_sense==s.id)box.SelectedIndex=box.Items.Count-1;
     dict.Children.Add(Paragraph(s.pos+" · "+s.definition));
     foreach(var pair in new[]{new{label="Synonyms",words=s.synonyms},new{label="Antonyms",words=s.antonyms}}){
       if(pair.words.Length==0)continue;
       dict.Children.Add(Paragraph(pair.label));var links=new WrapPanel();dict.Children.Add(links);
       foreach(var term in pair.words)links.Children.Add(Btn(term,()=>Navigate(term)));
     }
   }
   setting=false;
   if(packet!=null&&packet.idioms!=null)foreach(var idiom in packet.idioms)dict.Children.Add(Paragraph(idiom.term+" · "+idiom.definition));
   Text("MapDetail",edges.Length==0?"No links found. Try another word.":"Choose a related word to explore it.");
   if(edges.Length==0)return;
   if(page*8>=edges.Length)page=0;
   foreach(var e in edges){
     var item=Btn(e.relation+" · "+e.term,()=>Navigate(e.term));item.ToolTip=e.detail;list.Items.Add(item);
   }
   // Interleave relationship types so the first page includes semantic links.
   var visible=edges.GroupBy(e=>e.relation).SelectMany(g=>g.Select((edge,i)=>new{edge,i}))
     .OrderBy(pair=>pair.i).Skip(page*8).Take(8).Select(pair=>pair.edge).ToArray();
   for(int i=0;i<visible.Length;i++){
     var e=visible[i];double angle=2*Math.PI*i/visible.Length;
     double x=170+119*Math.Cos(angle),y=170+132*Math.Sin(angle);
     string key=e.relation=="exact"||e.relation=="multi"?"br7C9CFF":
       e.relation=="slant"||e.relation=="compound"?"br6FD3B2":
       e.relation=="synonym"||e.relation=="antonym"?"brF2A679":"brD88CFF";
     var color=(Brush)w.Resources[key];
     canvas.Children.Add(new System.Windows.Shapes.Line{X1=170,Y1=170,X2=x,Y2=y,Stroke=color,Opacity=.55});
     var b=Btn(e.term,()=>Navigate(e.term));b.Content=new TextBlock{Text=e.term,TextTrimming=TextTrimming.CharacterEllipsis,MaxWidth=84};b.Width=94;b.Height=38;b.Padding=new Thickness(3);b.Foreground=color;
     b.ToolTip=e.term+" · "+e.relation+" · "+e.detail;
     b.MouseEnter+=(s,args)=>Text("MapDetail",b.ToolTip.ToString());
     Canvas.SetLeft(b,x-47);Canvas.SetTop(b,y-19);canvas.Children.Add(b);
   }
   var center=Btn(anchor,()=>Favorite(anchor),true);center.Width=100;center.Height=40;center.ToolTip="Add to pad";
   Canvas.SetLeft(center,120);Canvas.SetTop(center,150);canvas.Children.Add(center);
 }
 void VerifyExplore(Engine engine){
   packet=json.Deserialize<Packet>(engine.Lookup("term=echo\tsense=\tlimit=36",4));
   anchor="echo";Map();Check(Combo("SenseBox").Items.Count>1&&Get<Canvas>("MapCanvas").Children.Count>1,"WordNet map");
   Check(Get<ListBox>("MapList").Items.Count==packet.edges.Length,"accessible list");
   Check(engine.Lookup("anchor=echo\tmode=compound\tphrases=1\tlimit=10",5).Contains("let go"),"compound");
   Check(engine.Lookup("anchor=memory\tmode=fits\ttarget_syl=3\tmeaning=music\tvocab=symphony\tlimit=10",5).Contains("symphony"),"fit");
   engine.Configure("zyxword N AY1 T");Check(engine.Lookup("zyxword",2).Contains("N AY1 T"),"custom phones");
   engine.Configure("");Check(!engine.Lookup("zyxword",2).Contains("N AY1 T"),"clear custom phones");
   ResetExplore();
 }
}
}

