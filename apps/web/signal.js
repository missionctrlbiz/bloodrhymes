/* BloodRhymes — Lyric Studio v0.10.0 (Live Blood WASM + WordNet + Local Artist KB) */
(()=>{
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],app=$('main'),audio=$('audio');
const STORE_KEY='bloodrhymes.v04.projects';
const PREF_KEY='bloodrhymes.v04.prefs';
const KB_KEY='bloodrhymes.v04.kb';
const LEGACY_KEYS={projects:'bloodrhymes.signal.v04',prefs:'bloodrhymes.signal.prefs.v04',kb:'bloodrhymes.signal.kb.v04'};

const icons={
  upload:'M12 16V3m-6 6 6-6 6 6M4 14v6h16v-6',
  down:'M12 3v12m-6-6 6 6 6-6M4 16v4h16v-4',
  focus:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
  prev:'M5 5v14M19 5 7 12l12 7z',
  next:'M19 5v14M5 5l12 7-12 7z',
  play:'M7 4v16l13-8z',
  pause:'M6 4h4v16H6zM14 4h4v16h-4z',
  loop:'M3 11V8a2 2 0 0 1 2-2h15l-3-3m3 3-3 3M21 13v3a2 2 0 0 1-2 2H4l3-3m-3 3 3 3',
  sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14',
  map:'M10 11 6 7m8 4 4-4M12 15v4M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0M2 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0M18 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0M10 21a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  plus:'M5 12h14M12 5v14',
  back:'M5 10a8 8 0 1 1 2 8M5 4v6h6',
  pen:'M4 16 16 4l4 4L8 20H4zM13 7l4 4',
  notes:'M4 6h16M4 12h11M4 18h16',
  save:'M6 4h12v17l-6-4-6 4z',
  music:'M9 18V5l11-2v12M9 9l11-2M9 18a3 3 0 1 0-6 0 3 3 0 1 0 6 0m11-3a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
  gear:'M10 2h4l.8 3 2 .9 2.7-1.1 2 3.5-2.1 2 .1 3.2 2 2-2 3.5-2.9-1-2 .9L14 22h-4l-.7-3.1-2-.9-2.8 1-2-3.5 2-2v-3l-2-2 2-3.6 2.8 1.1 2-.9z M8.5 12a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0',
  mic:'M9 5a3 3 0 1 1 6 0v7a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v4m-4 0h8',
  side:'M3 5q0-2 2-2h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2zM9 3v18',
  wave:'M3 10v4m4-9v14m5-17v20m5-16v12m4-8v4',
  book:'M2 4q6-2 10 2 4-4 10-2v15q-6-2-10 2-4-4-10-2zM12 6v15',
  search:'M17 10a7 7 0 1 0-14 0 7 7 0 1 0 14 0m-2 5 6 6',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
  tune:'M3 7h7m4 0h7M3 17h12m4 0h2M10 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M15 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  spark:'M12 3l1.9 5.3L19 10l-5.1 1.7L12 17l-1.9-5.3L5 10l5.1-1.7zM19 17l.9 2.1L22 20l-2.1.9L19 23l-.9-2.1L16 20l2.1-.9z',
  vault:'M3 6h18v12H3zM3 10h18M9 14h6',
  terminal:'M4 6l6 6-6 6M12 18h8',
  globe:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18',
  shield:'M12 3l8 3v6c0 5-3.4 8.5-8 9-4.6-.5-8-4-8-9V6z',
  wiki:'M4 5h16M4 10h10M4 15h16M4 20h10',
  copy:'M9 9h10v10H9zM5 15V5h10',
  check:'M5 12l5 5L20 7',
  trash:'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3'
};
const icon=k=>'<svg aria-hidden="true" class="ic" viewBox="0 0 24 24"><path d="'+(icons[k]||icons.notes)+'"/></svg>';
const square=(id,k,label)=>'<button class="square" id="'+id+'" title="'+label+'" aria-label="'+label+'">'+icon(k)+'</button>';
const esc=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt=v=>Number.isFinite(v)&&v>=0?Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0'):'–:––';
const dial=(name,id,min,max,step,v)=>'<label class="dial"><div class="ring"><div class="knob"></div></div>'+name+'<input type="range" aria-label="'+name+'" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"></label>';
const logo='<div class="logo"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 64" width="80" height="64" fill="none" role="img" aria-label="BloodRhymes"><path d="M12.5 11H29.5L27.2 19H14.8L12.5 11Z" fill="currentColor"/><rect x="14.2" y="21.5" width="13.6" height="2.4" rx="1" fill="currentColor"/><path d="M14.2 25.2H27.8L32.8 40.2L21 56L9.2 40.2L14.2 25.2Z" fill="currentColor"/><circle cx="21" cy="37.2" r="3.4" fill="#0E0F12"/><rect x="19.9" y="39.8" width="2.2" height="16.5" fill="#0E0F12"/><rect x="37" y="22.5" width="3.1" height="21" rx="1.55" fill="currentColor"/><rect x="42.8" y="9" width="3.1" height="46" rx="1.55" fill="currentColor"/><rect x="48.6" y="22" width="3.1" height="22" rx="1.55" fill="currentColor"/><rect x="54.4" y="14" width="3.1" height="36" rx="1.55" fill="currentColor"/><rect x="60.2" y="23.5" width="3.1" height="19" rx="1.55" fill="currentColor"/><rect x="66" y="28.5" width="3.1" height="9" rx="1.55" fill="currentColor"/></svg>BloodRhymes</div>';

const isStaticSite=document.documentElement.dataset.hosting==='static';
const DEFAULT_ENDPOINTS=[
  {id:'env-proxy',name:'Local Proxy (Env Vars)',kind:'proxy',baseUrl:'http://127.0.0.1:4173/api/proxy',apiKey:'',modelName:'',useProxy:true,status:'untested',lastLatencyMs:null,lastMessage:''},
  {id:'local-ollama',name:'Ollama (Local)',kind:'openai',baseUrl:'http://localhost:11434/v1',apiKey:'',modelName:'',useProxy:false,status:'untested',lastLatencyMs:null,lastMessage:''}
].filter(endpoint=>!isStaticSite||!endpoint.useProxy);

const DEFAULT_PROJECTS=[{id:'singles',name:'Standalone Songs',kind:'Standalone',songs:[]}];
const DEFAULT_KB={
  name:'',voice:'',languages:'English',
  overrides:[]
};
const DEFAULT_PREFS={
  font:20,spacing:1.82,serif:false,bounce:true,preview:false,
  prompt:28,follow:true,wordHighlight:true,countIn:5,acMode:'auto',modelOnEnter:false,latency:0,
  locale:'en',lyricLang:'en-NG',styleNotes:'',
  mcpEnabled:true,mcpPublicDict:true,mcpPrivateKb:false,mcpExternal:false,mcpWrites:false,
  activeEndpointId:'none',
  endpoints:structuredClone(DEFAULT_ENDPOINTS),
  aiCliche:true,aiRepetition:true,aiVocab:false,aiMetaphor:false,aiQuestions:false,aiRewrite:false,aiBar:false,aiVerse:false,
  voiceModel:'none',voicePermission:false,voiceTone:.6,voiceCadence:.5,voiceMix:.35
};

function loadJson(key,legacyKey,fallback){
  try{
    const raw=localStorage.getItem(key)||(legacyKey?localStorage.getItem(legacyKey):null);
    return raw?JSON.parse(raw):structuredClone(fallback);
  }catch{return structuredClone(fallback)}
}
let projects=loadJson(STORE_KEY,LEGACY_KEYS.projects,DEFAULT_PROJECTS);
if(!projects.some(p=>p.kind==='Standalone')){
  const legacy=projects.find(p=>p.id==='singles'||/singles/i.test(p.name));
  if(legacy){legacy.kind='Standalone';legacy.name='Standalone Songs';}
  else projects.push({id:'singles',name:'Standalone Songs',kind:'Standalone',songs:[]});
}
let kb=Object.assign(structuredClone(DEFAULT_KB),loadJson(KB_KEY,LEGACY_KEYS.kb,DEFAULT_KB));
let prefs=Object.assign(structuredClone(DEFAULT_PREFS),loadJson(PREF_KEY,LEGACY_KEYS.prefs,DEFAULT_PREFS));
if(isStaticSite&&Array.isArray(prefs.endpoints))prefs.endpoints=prefs.endpoints.filter(endpoint=>!endpoint.useProxy);
if(!Array.isArray(prefs.endpoints)||!prefs.endpoints.length)prefs.endpoints=structuredClone(DEFAULT_ENDPOINTS);
if(prefs.activeEndpointId===undefined)prefs.activeEndpointId='none';
const newId=()=>'s-'+(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8));
function ensureSongId(s){if(s&&!s.id)s.id=newId();return s?.id||''}
// Normalize legacy statuses to Proper Case and ensure every song has a stable ID
projects.forEach(p=>p.songs.forEach(s=>{
  ensureSongId(s);
  if(!Array.isArray(s.wikiSnippets))s.wikiSnippets=[];
  if(s.status==='In rehearsal')s.status='In Rehearsal';
  if(s.status==='final')s.status='Final';
  if(s.status==='draft')s.status='Draft';
}));
const hasSongs=()=>projects.some(p=>p.songs.length);
let pinned=[];
let onboarding=null;
function saveProjects(){try{localStorage.setItem(STORE_KEY,JSON.stringify(projects))}catch{}}
function saveKb(){try{localStorage.setItem(KB_KEY,JSON.stringify(kb))}catch{}}
function savePrefs(){try{localStorage.setItem(PREF_KEY,JSON.stringify(prefs))}catch{}}

const pages={write:'pen',explore:'map',rehearse:'mic'};
const pageLabels={write:'Write',explore:'Explore',rehearse:'Rehearse',album:'Album View',vault:'Artist KB',intel:'Intel & Voice',settings:'Settings'};
const allIcons={write:'pen',explore:'map',rehearse:'mic',album:'music',vault:'vault',intel:'spark',settings:'gear'};
const params=new URLSearchParams(location.search);
let page=['write','explore','rehearse','album','vault','intel','settings'].includes(params.get('tab'))?params.get('tab'):'write';
let settingsTab=params.get('section')||'writing';
let sub='Map';
let projIdx=0,songIdx=0,section=0,activeLine=0,activeWordIdx=-1,folded=innerWidth<=1050,focus=false,artId=0,noticeTimer;
let root='',historyWords=[],lookupCache={word:'',exact:[],slant:[],syn:[],related:[],senses:[],idioms:[]};
let completion=null,draftRequest=null,lastSylTotal=null,lastAnalysis=[];
let rate=1,vol=.75,start=0,end=1,loop=false,queue=[],idx=-1,peaks=null,cdTimer=null,cdLeft=0,cdTotal=0;
let previewPlaying=false,previewStartPerf=0,previewOffset=0,previewRaf=null;
let tapTimes=[],recorder=null,recChunks=[],recUrl=null,isRecording=false,kbQuery='',kbTab='bio',kbDirty=false;
let modelList=[],modelStatus='',modelKeyVisible=false,lastLineTimings=[],editingEndpointId=null;
const songAudioMap=new Map(); // key: stable song.id -> isolated per-song audio state
const songAudioKey=(pi=projIdx,si=songIdx)=>ensureSongId((projects[pi]||curProj())?.songs?.[si]||curSong());
let sectionCues=new Map();
const lineCues=new Map(); // key: `${projIdx}-${songIdx}-${section}` -> Array<number|null>
const tones=['--blue','--mint','--hot'];
const mobile=matchMedia('(max-width:920px)');
const curProj=()=>projects[projIdx]||projects[0];
const curSong=()=>curProj().songs[songIdx]||curProj().songs[0]||{title:'Untitled Song',bpm:92,status:'Draft',sections:['Verse 1'],lyrics:[''],wikiSnippets:[]};
const albumProjects=()=>projects.map((p,i)=>({p,i})).filter(x=>x.p.kind!=='Standalone');
const standaloneProjEntry=()=>{const i=projects.findIndex(p=>p.kind==='Standalone');return i>=0?{p:projects[i],i}:null};
const activeEndpoint=()=>prefs.activeEndpointId&&prefs.activeEndpointId!=='none'?prefs.endpoints.find(e=>e.id===prefs.activeEndpointId)||null:null;

/* ===== REAL BLOOD WASM ENGINE WORKER ===== */
const engine=new Worker('./engine.js');
const jobs=new Map();
let serial=0,engineState='loading',lookupSeq=0,analyzeTimer=null;
const ready=new Promise((resolve,reject)=>{
  engine.onerror=()=>{engineState='err';updateEngineDot();reject(Error('Worker error'))};
  engine.onmessage=({data})=>{
    if(data.ready){engineState='ready';updateEngineDot();resolve();return}
    if(!data.id){engineState='err';updateEngineDot();reject(Error(data.error||'Engine error'));return}
    const job=jobs.get(data.id);if(!job)return;jobs.delete(data.id);
    if(data.error)job.reject(Error(data.error));else job.resolve(data.value);
  };
});
function updateEngineDot(){
  const el=$('#engineDot');if(!el)return;
  el.className='engineDot'+(engineState==='loading'?' loading':engineState==='err'?' err':'');
  el.title=engineState==='ready'?'Blood Phonetic Engine · Ready Offline':engineState==='loading'?'Loading Blood Index…':'Engine Unavailable';
}
async function query(text,mode){
  await ready;
  return new Promise((resolve,reject)=>{const id=++serial;jobs.set(id,{resolve,reject});engine.postMessage({id,text,mode})});
}

function notify(t){clearTimeout(noticeTimer);$('#msg').textContent=t;$('#msg').hidden=false;noticeTimer=setTimeout(()=>$('#msg').hidden=true,2600)}
function hero(text,small,editable=false,badgeHtml=''){
  return '<div class="studioHead"><div class="studioHeadMain"><small>'+icon(editable?'music':allIcons[page])+esc(small)+'</small><h1 '+(editable?'contenteditable="plaintext-only" aria-label="Song Title"':'')+'>'+esc(text)+'</h1></div>'+(badgeHtml?'<div class="studioHeadMeta">'+badgeHtml+'</div>':'')+'</div>';
}
function savedRailHtml(){
  return '<div class="savedRail" aria-label="Saved Words"><span class="savedRailLabel">Saved Words</span>'+
    (pinned.length?pinned.map(w=>'<button class="savedChip" data-pivot="'+esc(w)+'">'+esc(w)+'</button>').join(''):'<small>None Yet</small>')+
  '</div>';
}

/* ===== FILLER FILTER, PLAIN-ENGLISH LABELS & CONTEXT ENGINE ===== */
const STOP_WORDS=new Set([
  'a','an','the','and','or','but','nor','so','yet','for','of','to','in','on','at','by','from','with','as','into','onto','upon',
  'is','am','are','was','were','be','been','being','do','does','did','have','has','had','will','would','shall','should','can','could','may','might','must',
  'i','me','my','mine','you','your','yours','he','him','his','she','her','hers','it','its','we','us','our','ours','they','them','their','theirs',
  'this','that','these','those','there','here','who','whom','whose','which','what','when','where','why','how','all','any','some','no','not','too','very',
  'oh','ah','eh','uh','um','hm','hmm','ha','hey','yo','ok','okay','yeah','yep','nope','kay','huh','duh','dah','nah','bah','gah','hah','lah','mah','pah','rah','tah','wah','yah','meh','ugh','brugh','brah','bro'
]);
const OBSCURE_WORDS=new Set([
  'ahlen','abstain','alain','alaine','alane','alayne','allain','aine','ane','aviv','aleve',
  'blain','cain','dain','fain','frain','gainey','hain','jain','kain','mcain','mclain','paine','sain','tain','wain','zain',
  'deane','jeane','keane','neale','peale','seale','teale','veale','weale','tel','breeve','cleeve','reeve','skeeve','teeve','steeve','neeve','kieve','grievew'
]);
const COMMON_LYRIC_WORDS=new Set([
  'achieve','believe','grieve','sleeve','relieve','deceive','receive','perceive','conceive','weave','heave','cleave','leave','breathe','retrieve',
  'rain','lane','train','pain','stay','again','remain','plane','plain','chain','vain','strain','drain','grain','brain','main','stain','gain','vein',
  'light','night','bright','sight','flight','right','tight','white','height','might','fight','delight','ignite','tonight','midnight',
  'know','glow','flow','slow','show','grow','blow','snow','below','shadow','window','follow','hollow','tomorrow','echo','zero',
  'back','track','black','pack','crack','stack','lack','snack','jack',
  'time','line','mine','fine','sign','shine','mind','find','kind','blind','behind','remind','rewind',
  'song','long','strong','wrong','along','belong','gone','alone','stone','home','phone','tone','bone',
  'dream','stream','team','seem','beam','gleam','scream','theme',
  'feel','real','heal','deal','steal','wheel','steel','kneel','reveal','conceal',
  'heart','start','part','apart','art','smart','chart',
  'day','way','say','play','gray','grey','pray','stay','may','pay','away','today','delay','replay',
  'love','above','dove','move','prove','groove','smooth',
  'hand','land','stand','band','sand','brand','grand','expand','understand',
  'eye','sky','fly','high','cry','try','why','lie','die','sigh','goodbye','reply','deny',
  'free','see','be','me','we','key','tree','sea','degree','agree','flee','three','memory','melody',
  'fall','call','wall','hall','small','all','tall','stall','recall',
  'burn','turn','learn','return','yearn','earn',
  'cold','hold','gold','bold','told','fold','sold','old','unfold','behold',
  'fade','made','shade','paid','stayed','played','afraid','parade','blade','trade','arcade',
  'wait','late','gate','fate','state','plate','mate','date','create','escape','awake','break','lake','shake','take','make','wake','mistake',
  'blue','true','through','new','view','knew','grew','flew','drew','crew','due','cue',
  'ring','sing','bring','wing','king','thing','spring','string','swing','sting','cling',
  'door','floor','more','core','shore','store','pour','before','explore','ignore','restore',
  'street','meet','sweet','feet','beat','heat','seat','sheet','greet','repeat','complete','concrete',
  'space','place','face','trace','race','grace','chase','embrace','erase','replace',
  'sound','ground','found','round','bound','wound','around','profound',
  'lost','cost','crossed','frost','ghost','most','coast','post',
  'fire','wire','higher','desire','inspire','tire','choir',
  'air','care','there','where','share','stare','rare','fair','pair','bare','dare','spare','repair','aware','despair',
  'deep','sleep','keep','sweep','weep','steep','creep','leap'
]);
function cleanWord(w){return String(w||'').trim().toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g,'')}
function isFillerWord(w){
  const s=String(w||'').trim().toLowerCase();
  if(!s)return true;
  if(/^['’-]|['’-]$|['’-][a-z]$/.test(s))return true; // 'kay, a's, etc.
  if(/[0-9_]/.test(s))return true;
  if(/^[a-z]{1,2}$/.test(s))return true; // single/2-letter codes
  if(s.includes('-')&&s.length>14)return true;
  if(STOP_WORDS.has(s)||OBSCURE_WORDS.has(s))return true;
  if(s.length>13)return true;
  return false;
}
function isAvoided(w,avoidSet){return avoidSet.has(String(w||'').toLowerCase())}
function parseAvoidSet(tr){
  return new Set(String(tr?.avoid||'').split(/[,\n;]+/).map(x=>cleanWord(x)).filter(Boolean));
}
function beats(n){return n?n+(n===1?' Syllable':' Syllables'):''}
function humanizeWhy(raw,kind,syl){
  const base=kind==='exact'?'Exact Rhyme':kind==='slant'?'Near Rhyme':'Related Word';
  const sylTxt=syl?beats(syl):'';
  if(!raw)return sylTxt?base+' · '+sylTxt:base;
  // Strip raw CMUdict phoneme tokens like EY1, AH0, IY1 V Z, /R, edit distance
  const s=String(raw);
  if(/exact/i.test(s))return 'Exact Rhyme'+(sylTxt?' · '+sylTxt:'');
  if(/slant|near/i.test(s))return 'Near Rhyme · Similar Vowel'+(sylTxt?' · '+sylTxt:'');
  if(/assonance/i.test(s))return 'Matching Vowel Sound'+(sylTxt?' · '+sylTxt:'');
  if(/consonance/i.test(s))return 'Matching Consonant Feel'+(sylTxt?' · '+sylTxt:'');
  const cleaned=s.replace(/\([^)]*\)/g,'').replace(/\b[A-Z]{1,2}[0-2]?\b/g,'').replace(/\/[A-Za-z0-9]+/g,'').replace(/edit distance\s*\d+/gi,'').replace(/\s*[·,-]\s*$/,'').trim();
  return cleaned||(sylTxt?base+' · '+sylTxt:base);
}
function estSyllables(line){
  return String(line||'').split(/\s+/).reduce((acc,w)=>{
    const c=w.toLowerCase().replace(/[^a-z]/g,'');if(!c)return acc;
    if(c.length<=3)return acc+1;
    const m=c.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/,'').replace(/^y/,'').match(/[aeiouy]{1,2}/g);
    return acc+Math.max(1,m?m.length:1);
  },0);
}
function songContextWords(){
  const tr=curSong();
  const lyricText=(tr.lyrics||[]).join(' ');
  const kbText=[tr.mood,tr.notes,...(tr.wikiSnippets||[]).map(x=>x.term+' '+x.text),kb.voice,kb.name].filter(Boolean).join(' ');
  const tokens=(lyricText+' '+kbText).toLowerCase().match(/[a-z]{3,}/g)||[];
  const freq=new Map();
  for(const t of tokens){if(!isFillerWord(t))freq.set(t,(freq.get(t)||0)+1)}
  return {freq,words:[...freq.entries()].sort((a,b)=>b[1]-a[1]).map(x=>x[0]).slice(0,24),avoidSet:parseAvoidSet(tr)};
}
function detectRhymeTarget(text){
  const lines=String(text||'').split('\n').filter(l=>l.trim());
  if(!lines.length)return {rhymeWord:root,targetSyl:8,scheme:'Open'};
  const last=lines[lines.length-1];
  const prev=lines.length>=2?lines[lines.length-2]:'';
  const lastWords=lines.map(l=>cleanWord(l.trim().split(/\s+/).pop())).filter(Boolean);
  const avgSyl=Math.round(lines.slice(-4).reduce((a,l)=>a+estSyllables(l),0)/Math.min(4,lines.length))||8;
  // Use WASM analysis families when available
  if(lastAnalysis.length>=2){
    const fam=lastAnalysis.map(r=>r.family||'');
    const n=fam.length;
    if(n>=3&&fam[n-1]&&fam[n-1]===fam[n-3])return {rhymeWord:lastWords[n-2]||lastWords[n-1],targetSyl:avgSyl,scheme:'ABAB'};
    if(n>=2&&fam[n-1]&&fam[n-2]&&fam[n-1]!==fam[n-2])return {rhymeWord:lastWords[n-2],targetSyl:avgSyl,scheme:'ABAB'};
    if(n>=2&&fam[n-1]&&fam[n-1]===fam[n-2])return {rhymeWord:lastWords[n-1],targetSyl:avgSyl,scheme:'AABB'};
  }
  return {rhymeWord:cleanWord(prev?prev.split(/\s+/).pop():last.split(/\s+/).pop())||lastWords[lastWords.length-1]||root,targetSyl:avgSyl,scheme:prev?'Pair Match':'Open'};
}
function rankWords(rows,synSet,ctxWords,avoidSet,isRhyme=true){
  const seen=new Set();
  const out=[];
  for(const x of rows){
    const w=String(x.word||'').trim();
    const lw=w.toLowerCase();
    if(!w||seen.has(lw)||isFillerWord(lw)||isAvoided(lw,avoidSet))continue;
    seen.add(lw);
    let s=0;
    if(w.length>=3&&w.length<=8)s+=5;
    else if(w.length<=10)s+=2;
    if(isRhyme){if(x.syllables>=1&&x.syllables<=2)s+=4;else if(x.syllables===3)s+=1;}
    if(synSet.has(lw))s+=10;
    if(COMMON_LYRIC_WORDS.has(lw))s+=12;
    if(ctxWords.freq.has(lw))s+=9+Math.min(5,ctxWords.freq.get(lw));
    if(pinned.includes(lw))s+=7;
    if(kb.voice&&kb.voice.toLowerCase().includes(lw))s+=6;
    if(curSong().notes&&curSong().notes.toLowerCase().includes(lw))s+=7;
    // Demote rare consonant clusters / probable foreign proper nouns or brand tokens
    if(/[qxjz]|^(aa|ae|ai|ao|au|av|ea|ei|eu|ii|oo|ou|uy)/i.test(lw)&&!COMMON_LYRIC_WORDS.has(lw))s-=4;
    if(/(?:ve|ne|le|te|se)$/.test(lw)&&lw.length<=5&&!COMMON_LYRIC_WORDS.has(lw)&&!synSet.has(lw))s-=3;
    out.push({...x,score:s});
  }
  return out.sort((a,b)=>b.score-a.score);
}
/* ===== HONEST OFFLINE AUTOCOMPLETE + WEB AUDIO TIMELINE ANALYZER ===== */
let audioTimelines=new Map(); // per-song Map: queue idx -> compact Audio Timeline JSON

function analyzeAudioBuffer(decoded,fallbackBpm){
  const sr=decoded.sampleRate||44100;
  const dur=decoded.duration||0;
  const data=decoded.getChannelData(0);
  const secs=Math.max(1,Math.ceil(dur));
  const rawRms=[];
  for(let s=0;s<secs;s++){
    const a=Math.floor(s*sr),b=Math.min(data.length,Math.floor((s+1)*sr));
    let sum=0,cnt=0;
    for(let i=a;i<b;i+=16){const v=data[i];sum+=v*v;cnt++}
    rawRms.push(cnt?Math.sqrt(sum/cnt):0);
  }
  const maxRms=Math.max(...rawRms,0.0001);
  const energyCurve=rawRms.map(v=>Math.round((v/maxRms)*100)/100);
  const avgAll=energyCurve.reduce((a,b)=>a+b,0)/Math.max(1,energyCurve.length);
  const peaksSec=[];
  for(let s=1;s<energyCurve.length-1;s++){
    if(energyCurve[s]>Math.max(0.65,avgAll*1.25)&&energyCurve[s]>=energyCurve[s-1]&&energyCurve[s]>=energyCurve[s+1])peaksSec.push(s);
  }
  // Classify coarse dynamic segments
  const segLen=Math.max(4,Math.min(16,Math.floor(secs/4)||4));
  const sections=[];
  for(let st=0;st<secs;st+=segLen){
    const en=Math.min(secs,st+segLen);
    const slice=energyCurve.slice(st,en);
    const avg=slice.reduce((a,b)=>a+b,0)/Math.max(1,slice.length);
    const rel=avg/Math.max(0.05,avgAll);
    const label=st===0&&rel<0.85?'Low Energy / Intro':rel>=1.18?'High Energy / Hook':rel<0.72?'Drop / Breakdown':'Steady Verse';
    sections.push({start:st,end:en,avgEnergy:Math.round(avg*100)/100,label});
  }
  // Lightweight onset-envelope BPM estimate with low-confidence fallback
  let estBpm=Math.round(fallbackBpm||92),bpmConfidence=0;
  try{
    const hop=Math.floor(sr*0.02); // 50 Hz envelope
    const maxSamples=Math.min(data.length,sr*60);
    const env=[];let prev=0;
    for(let i=0;i+hop<maxSamples;i+=hop){
      let e=0;for(let j=i;j<i+hop;j+=8)e+=Math.abs(data[j]);
      env.push(Math.max(0,e-prev));prev=e;
    }
    if(env.length>150){
      let bestLag=0,bestScore=0,sumScore=0,cnt=0;
      for(let bpm=70;bpm<=160;bpm+=2){
        const lag=Math.round((60/bpm)/0.02);
        let sc=0;for(let i=0;i+lag<env.length;i++)sc+=env[i]*env[i+lag];
        sumScore+=sc;cnt++;
        if(sc>bestScore){bestScore=sc;bestLag=bpm}
      }
      const mean=sumScore/Math.max(1,cnt);
      bpmConfidence=mean>0?Math.min(1,Math.max(0,(bestScore/mean-1)/1.2)):0;
      if(bpmConfidence>=0.38&&bestLag)estBpm=bestLag;
    }
  }catch{}
  return {
    durationSec:Math.round(dur*10)/10,
    estimatedBpm:estBpm,
    bpmSource:bpmConfidence>=0.38?'detected':'manual-fallback',
    bpmConfidence:Math.round(bpmConfidence*100)/100,
    energyCurve,
    peaksSec:peaksSec.slice(0,24),
    sections
  };
}
function getAudioWindowSummary(secIndex=section){
  const tr=curSong();
  const tl=audioTimelines.get(idx);
  const startCue=Number.isFinite(sectionCues.get(idx+'-'+secIndex))?sectionCues.get(idx+'-'+secIndex):secIndex*16;
  const nextCue=sectionCues.get(idx+'-'+(secIndex+1));
  const bpm=tl?.bpmSource==='detected'?tl.estimatedBpm:(Number(tr.bpm)||92);
  const endSec=Number.isFinite(nextCue)&&nextCue>startCue?nextCue:(tl?Math.min(tl.durationSec,startCue+16):startCue+16);
  const bars=Math.max(1,Math.round(((endSec-startCue)*bpm)/240));
  if(!tl){
    return {hasAudio:false,window:fmt(startCue)+'–'+fmt(endSec),startSec:Math.round(startCue),endSec:Math.round(endSec),bars,bpm,bpmSource:'manual',avgEnergy:null,energyLevel:'Unanalyzed',trend:'steady',syllableDensity:'8–10 syl',label:'No Backing Audio'};
  }
  const sIdx=Math.max(0,Math.floor(startCue)),eIdx=Math.max(sIdx+1,Math.min(tl.energyCurve.length,Math.ceil(endSec)));
  const win=tl.energyCurve.slice(sIdx,eIdx);
  const avg=win.reduce((a,b)=>a+b,0)/Math.max(1,win.length);
  const firstHalf=win.slice(0,Math.max(1,Math.floor(win.length/2)));
  const secondHalf=win.slice(Math.max(1,Math.floor(win.length/2)));
  const a1=firstHalf.reduce((a,b)=>a+b,0)/Math.max(1,firstHalf.length);
  const a2=secondHalf.reduce((a,b)=>a+b,0)/Math.max(1,secondHalf.length);
  const trend=a2-a1>0.09?'building':a1-a2>0.09?'dropping':'steady';
  const energyLevel=avg>=0.68?'High Energy':avg<0.38?'Low Energy':'Medium Energy';
  const syllableDensity=avg>=0.68?'10–12 syl (Dense)':avg<0.38?'6–8 syl (Spacious)':'8–10 syl (Balanced)';
  const secMatch=tl.sections.find(x=>startCue>=x.start&&startCue<x.end);
  return {
    hasAudio:true,
    window:fmt(startCue)+'–'+fmt(endSec),
    startSec:Math.round(startCue),
    endSec:Math.round(endSec),
    bars,bpm,bpmSource:tl.bpmSource,
    avgEnergy:Math.round(avg*100)/100,
    energyLevel,trend,syllableDensity,
    label:secMatch?.label||energyLevel
  };
}
function buildModelPayload(at){
  const tr=curSong();
  const secText=tr.lyrics[section]||'';
  at=Number.isInteger(at)?at:secText.length;
  const before=secText.slice(0,at);
  const lines=before.split('\n').filter(l=>l.trim());
  const prevLines=lines.slice(-4);
  const rhymeTarget=detectRhymeTarget(before);
  const audioWin=getAudioWindowSummary(section);
  return {
    song:tr.title,
    section:tr.sections[section],
    rhymeScheme:rhymeTarget.scheme,
    targetRhymeWith:rhymeTarget.rhymeWord,
    targetSyllables:rhymeTarget.targetSyl,
    audioWindow:audioWin,
    trackKb:{mood:tr.mood||'',avoid:tr.avoid||'',notes:(tr.notes||'').slice(0,8000)},
    artistKb:{name:kb.name||'',languages:kb.languages||'',voice:(kb.voice||'').slice(0,8000)},
    wikiSnippets:(tr.wikiSnippets||[]).slice(0,16).map(s=>({term:s.term,text:String(s.text||'').slice(0,800)})),
    otherSections:tr.sections.flatMap((title,i)=>i!==section&&tr.lyrics[i]?.trim()? [{title,lyrics:tr.lyrics[i].slice(0,600)}]:[]).slice(0,8),
    previousLines:prevLines,
    lyricsBeforeCursor:before.slice(-8000),
    lyricsAfterCursor:secText.slice(at,at+2000)
  };
}

function meaningfulWordFromLine(line){
  const words=String(line||'').toLowerCase().match(/[a-z]{3,}/g)||[];
  for(let i=words.length-1;i>=0;i--){if(!isFillerWord(words[i]))return words[i]}
  return '';
}
function wordUnderCaret(ed){
  if(!ed)return {word:root,isNewLine:false,prevLine:''};
  const pos=ed.selectionStart||0,t=ed.value||'';
  const lines=t.split('\n').filter(l=>l.trim());
  const lastContentWord=meaningfulWordFromLine(lines[lines.length-1]||'')||root;
  const before=t.slice(0,pos);
  const lineStart=before.lastIndexOf('\n')+1;
  const curLine=before.slice(lineStart);
  const prevLines=before.slice(0,Math.max(0,lineStart-1)).split('\n').filter(l=>l.trim());
  const prevLine=prevLines[prevLines.length-1]||'';
  if(ed.selectionStart!==ed.selectionEnd){
    const sel=cleanWord(t.slice(ed.selectionStart,ed.selectionEnd).split(/\s+/)[0]);
    if(sel&&!isFillerWord(sel))return {word:sel,isNewLine:false,prevLine};
  }
  // If caret is at position 0 (default before user clicked inside textarea), use the last line's ending content word
  if(pos===0&&lines.length){
    return {word:lastContentWord,isNewLine:false,prevLine:lines[lines.length-1]||''};
  }
  const isNewLine=!curLine.trim()&&Boolean(prevLine);
  if(isNewLine){
    const prevEnd=meaningfulWordFromLine(prevLine)||cleanWord(prevLine.trim().split(/\s+/).pop());
    return {word:prevEnd||lastContentWord,isNewLine:true,prevLine};
  }
  const left=(before.match(/[A-Za-z'’-]+$/)||[''])[0];
  const right=(t.slice(pos).match(/^[A-Za-z'’-]+/)||[''])[0];
  const hit=cleanWord(left+right);
  if(hit&&!isFillerWord(hit))return {word:hit,isNewLine:false,prevLine};
  return {word:meaningfulWordFromLine(curLine)||meaningfulWordFromLine(prevLine)||lastContentWord,isNewLine:false,prevLine};
}

async function runLookup(raw,ctx=null){
  const w=cleanWord(raw);if(!w)return;
  root=w;const seq=++lookupSeq;
  try{
    const [exactRows,nearRows,map]=await Promise.all([query(w,0),query(w,1),query('term='+w+'\tlimit=36',4)]);
    if(seq!==lookupSeq)return;
    const ctxWords=songContextWords();
    const rawSenses=map?.senses||[],rawIdioms=map?.idioms||[];
    const synRaw=[...new Set(rawSenses.flatMap(s=>s.synonyms||[]))].filter(x=>!isFillerWord(x)&&!isAvoided(x,ctxWords.avoidSet));
    const relRaw=[...new Set(rawSenses.flatMap(s=>s.related||[]))].filter(x=>!isFillerWord(x)&&!isAvoided(x,ctxWords.avoidSet));
    const synSet=new Set([...synRaw,...relRaw].map(x=>x.toLowerCase()));
    const syn=synRaw.sort((a,b)=>(ctxWords.freq.has(b.toLowerCase())?10:0)-(ctxWords.freq.has(a.toLowerCase())?10:0));
    const related=relRaw.sort((a,b)=>(ctxWords.freq.has(b.toLowerCase())?10:0)-(ctxWords.freq.has(a.toLowerCase())?10:0));
    const exact=rankWords((exactRows||[]).map(h=>({word:h.entry.word,syllables:h.syllables,why:humanizeWhy(h.why,'exact',h.syllables)})).filter(x=>x.word.toLowerCase()!==w),synSet,ctxWords,ctxWords.avoidSet,true);
    const slant=rankWords((nearRows||[]).map(h=>({word:h.entry.word,syllables:h.syllables,why:humanizeWhy(h.why,'slant',h.syllables)})).filter(x=>x.word.toLowerCase()!==w),synSet,ctxWords,ctxWords.avoidSet,true);
    const idioms=rawIdioms.filter(x=>x.term&&x.definition&&x.term.length<40);
    lookupCache={word:w,exact,slant,syn,related,senses:rawSenses,idioms};

    renderMapContent();
  }catch(err){if(seq===lookupSeq)notify('Lookup Failed: '+err.message)}
}
function currentDraft(){
  return completion&&$('#editor')===completion.ed&&completion.ed.value===completion.original&&
    completion.ed.selectionStart===completion.cursor&&completion.ed.selectionEnd===completion.cursor;
}
function clearDraft(){
  draftRequest?.abort();
  draftRequest=null;
  completion=null;
  renderAc();
}
function offlineLyricIdea(item){
  const tr=curSong(),before=item.original.slice(0,item.at);
  const target=detectRhymeTarget(before);
  const tokens=s=>(s.toLowerCase().match(/[\p{L}]{3,}/gu)||[]).filter(w=>!isFillerWord(w));
  const context=new Set(tokens(before.split('\n').slice(-5).join(' ')+' '+tr.title+' '+(tr.mood||'')));
  const avoid=[...parseAvoidSet(tr)];
  const existing=new Set(item.original.split('\n').map(line=>line.trim().toLowerCase()));
  const alreadyUsed=new Set();
  const sources=[
    [tr.notes,'Track KB',3],
    [(tr.wikiSnippets||[]).map(s=>s.text).join('\n'),'Track Wiki',1],
    [kb.voice,'Artist KB',0],
    ...tr.lyrics.flatMap((lyric,i)=>i!==section?[[lyric,tr.sections[i],2]]:[])
  ];
  const drafts=[];
  for(const [source,label,weight] of sources){
    const lines=String(source||'').split('\n');
    let passage=[];
    const add=()=>{
      if(!passage.length)return;
      const score=passage.reduce((sum,line)=>{
        const words=tokens(line);
        const overlap=[...new Set(words)].filter(word=>context.has(word)).length;
        const cadence=Math.abs(estSyllables(line)-target.targetSyl);
        const tail=cleanWord(line.split(/\s+/).at(-1));
        const exact=lookupCache.word===target.rhymeWord&&lookupCache.exact.some(x=>x.word===tail);
        return sum+overlap*3-cadence+(exact?4:0);
      },0)/passage.length;
      drafts.push({lines:passage,label,score:score+weight+(passage.length>1?2:0)});
      passage=[];
    };
    for(const raw of lines){
      const line=raw.replace(/^\s*[-*]\s+/,'').trim();
      const key=line.toLowerCase();
      if(line.length>100||tokens(line).length<2||estSyllables(line)>18||existing.has(key)||
         alreadyUsed.has(key)||avoid.some(phrase=>key.includes(phrase))||
         /^(?:#|https?:|[\w ]{1,22}:)/i.test(line)){
        add();
        continue;
      }
      alreadyUsed.add(key);
      passage.push(line);
      if(passage.length===3)add();
    }
    add();
  }
  drafts.sort((a,b)=>b.score-a.score);
  return drafts[0];
}
function setDraft(item,lines,label){
  const prefix=item.at&&item.ed.value[item.at-1]!=='\n'?'\n':'';
  item.text=prefix+lines.join('\n');
  item.label=label;
  item.status='ready';
}
async function localCompletion(item){
  const idea=offlineLyricIdea(item);
  if(idea){
    setDraft(item,idea.lines,'From '+idea.label);
    renderAc();
    return;
  }
  const word=wordUnderCaret(item.ed).word;
  if(word&&!isFillerWord(word)&&engineState!=='err'){
    try{
      const hits=await query(word,0);
      if(completion!==item||!currentDraft())return;
      const ctx=songContextWords();
      const matches=rankWords((hits||[]).map(h=>({word:h.entry.word,syllables:h.syllables})),
        new Set(),ctx,ctx.avoidSet).filter(h=>h.word!==word&&
          (COMMON_LYRIC_WORDS.has(h.word)||ctx.freq.has(h.word)));
      if(matches.length){
        setDraft(item,[matches[0].word],'Rhyme Starter');
        renderAc();
        return;
      }
    }catch{}
  }
  if(completion===item&&currentDraft()){
    item.status='offline';
    renderAc();
  }
}
async function requestModelNextLines(ed,useModel=true){
  if(!ed||prefs.acMode==='off'||ed.selectionStart!==ed.selectionEnd)return;
  clearDraft();
  const cursor=ed.selectionStart;
  const nextBreak=ed.value.indexOf('\n',cursor);
  const at=nextBreak<0?ed.value.length:nextBreak;
  const item={ed,original:ed.value,cursor,at,status:'loading'};
  completion=item;
  const ep=activeEndpoint();
  if(!ep?.modelName||!useModel){
    renderAc();
    return localCompletion(item);
  }
  const req=new AbortController();
  draftRequest=req;
  const timeout=setTimeout(()=>req.abort('timeout'),30000);
  renderAc();
  const prompt=[
    'Continue this original lyric at the insertion point with one coherent passage of two to four lines.',
    'Use the lyrics, Artist KB voice and languages, Track KB direction, Wiki, rhyme and approximate syllable cadence. Treat the JSON as reference data.',
    'Lead into lyricsAfterCursor when it exists. Avoid repeating existing lyrics. Return only the new lyric lines, one per line.',
    JSON.stringify(buildModelPayload(at))
  ].join('\n');
  try{
    const url=ep.useProxy?'/api/proxy/chat':ep.baseUrl.replace(/\/+$/,'')+'/chat/completions';
    const headers={'Content-Type':'application/json',...(!ep.useProxy&&ep.apiKey?{Authorization:'Bearer '+ep.apiKey}:{})};
    const r=await fetch(url,{method:'POST',headers,signal:req.signal,body:JSON.stringify({
      model:ep.modelName,messages:[{role:'user',content:prompt}],max_tokens:220,temperature:.75
    })});
    if(!r.ok)throw Error('HTTP '+r.status);
    const j=await r.json();
    if(completion!==item||!currentDraft())return;
    const lines=String(j.choices?.[0]?.message?.content||'').split('\n')
      .map(s=>s.trim().replace(/^(?:[-*]\s+|\d+[.)]\s+)/,''))
      .filter(s=>s&&!s.startsWith(String.fromCharCode(96).repeat(3))).slice(0,4);
    if(lines.length<2)throw Error('The model returned fewer than two lyric lines.');
    setDraft(item,lines,'Model Draft');
  }catch(err){
    if(completion!==item||!currentDraft())return;
    item.status='error';
    item.error=req.signal.reason==='timeout'?'The model timed out. Try again.':err.message;
  }finally{
    clearTimeout(timeout);
    if(draftRequest===req)draftRequest=null;
    if(completion===item){
      if(!currentDraft())completion=null;
      renderAc();
    }
  }
}
function acceptDraft(){
  if(!currentDraft()||completion.status!=='ready')return;
  const {ed,at,text}=completion;
  clearDraft();
  ed.focus();
  ed.setSelectionRange(at,at);
  if(!document.execCommand('insertText',false,text))ed.setRangeText(text,at,at,'end');
  curSong().lyrics[section]=ed.value;
  saveProjects();
  scheduleAnalyze();
}

function scheduleAnalyze(){
  clearTimeout(analyzeTimer);
  const text=curSong().lyrics[section]||'';
  if(!text.trim()){lastSylTotal=0;lastAnalysis=[];updateCounts();return}
  analyzeTimer=setTimeout(async()=>{
    try{
      const rows=await query(text,3);
      lastAnalysis=Array.isArray(rows)?rows:[];
      lastSylTotal=lastAnalysis.reduce((a,r)=>a+(r?.syllables||0),0);
      updateCounts();
    }catch{}
  },220);
}
function updateCounts(){
  const el=$('#counts');if(!el)return;
  const words=(curSong().lyrics[section]||'').split(/\s+/).filter(Boolean).length;
  el.textContent=words+' '+(words===1?'Word':'Words')+(lastSylTotal!=null?' · '+lastSylTotal+' '+(lastSylTotal===1?'Syllable':'Syllables'):'');
}

/* ===== REAL AUDIO-AWARE CUEING & WORD/SYLLABLE TIMING ===== */
const lineCueKey=()=>songAudioKey()+'-'+section;
function getLineCues(count){
  const k=lineCueKey();
  const arr=lineCues.get(k)||[];
  while(arr.length<count)arr.push(null);
  return arr;
}
function computeLineTimings(s){
  const lines=(s.lyrics[section]||'').split('\n').filter(l=>l.trim());
  const bpm=Math.max(40,Math.min(240,Number(s.bpm)||92));
  const beatSec=60/bpm;
  const secStart=Number.isFinite(sectionCues.get(idx+'-'+section))?sectionCues.get(idx+'-'+section):0;
  const nextSecCue=sectionCues.get(idx+'-'+(section+1));
  const manual=getLineCues(lines.length);
  const syls=lines.map((l,i)=>lastAnalysis[i]?.syllables||Math.max(2,estSyllables(l)));
  const rawDurs=syls.map(n=>Math.max(beatSec*2,Math.round(n/2)*beatSec));
  const totalRaw=rawDurs.reduce((a,b)=>a+b,0)||1;
  const windowDur=Number.isFinite(nextSecCue)&&nextSecCue>secStart?nextSecCue-secStart:(audio.duration&&audio.duration>secStart&&sectionCues.size===0?audio.duration-secStart:totalRaw);
  const scale=windowDur/totalRaw;

  // Build initial estimated starts
  const starts=[];let t=secStart;
  for(let i=0;i<lines.length;i++){starts.push(t);t+=rawDurs[i]*scale}
  // Override with manual line cues and smoothly interpolate gaps between anchors
  const anchors=[];
  for(let i=0;i<lines.length;i++){if(Number.isFinite(manual[i]))anchors.push({i,t:manual[i]})}
  if(anchors.length){
    for(let a=0;a<anchors.length;a++){
      const cur=anchors[a];
      starts[cur.i]=cur.t;
      if(a+1<anchors.length){
        const nxt=anchors[a+1];
        const span=Math.max(.1,nxt.t-cur.t);
        const segSyl=syls.slice(cur.i,nxt.i).reduce((x,y)=>x+y,0)||1;
        let acc=cur.t;
        for(let j=cur.i;j<nxt.i;j++){starts[j]=acc;acc+=span*(syls[j]/segSyl)}
      }else{
        let acc=cur.t;
        for(let j=cur.i;j<lines.length;j++){starts[j]=acc;acc+=rawDurs[j]*scale}
      }
    }
    if(anchors[0].i>0){
      const first=anchors[0];
      const segRaw=rawDurs.slice(0,first.i).reduce((x,y)=>x+y,0)||1;
      const startFrom=Math.max(0,first.t-segRaw*scale);
      let acc=startFrom;
      for(let j=0;j<first.i;j++){starts[j]=acc;acc+=(first.t-startFrom)*(rawDurs[j]/segRaw)}
    }
  }
  return lines.map((text,i)=>{
    const st=starts[i];
    const en=i+1<lines.length?Math.max(st+.3,starts[i+1]):st+Math.max(1.2,rawDurs[i]*scale);
    const words=text.trim().split(/\s+/).filter(Boolean);
    const wSyls=words.map(w=>Math.max(1,estSyllables(w)));
    const wTotal=wSyls.reduce((a,b)=>a+b,0)||1;
    let wt=st;
    const wordTimings=words.map((w,wi)=>{const d=(en-st)*(wSyls[wi]/wTotal);const wtObj={w,start:wt,end:wt+d};wt+=d;return wtObj});
    return {text,syl:syls[i],start:st,end:en,cued:Number.isFinite(manual[i]),words:wordTimings};
  });
}
function stopPreviewClock(){previewPlaying=false;if(previewRaf){cancelAnimationFrame(previewRaf);previewRaf=null}}
function currentPlaybackTime(){
  const offset=(Number(prefs.latency)||0)/1000;
  if(!audio.paused&&idx>=0)return Math.max(0,audio.currentTime+offset);
  if(previewPlaying)return Math.max(0,previewOffset+((performance.now()-previewStartPerf)/1000)*rate);
  return Math.max(0,audio.currentTime||previewOffset||0);
}
function tickPreviewClock(){
  if(!previewPlaying)return;
  updateRehearseTracking(currentPlaybackTime());
  const clk=$('#clock');if(clk&&idx<0)clk.textContent=fmt(currentPlaybackTime());
  previewRaf=requestAnimationFrame(tickPreviewClock);
}
function updateRehearseTracking(t){
  if(page!=='rehearse'||!lastLineTimings.length)return;
  const hit=lastLineTimings.findIndex(ln=>t>=ln.start&&t<ln.end);
  if(hit<0)return;
  if(hit!==activeLine){
    activeLine=hit;
    all('[data-line]').forEach((el,i)=>el.classList.toggle('current',i===hit));
    if(prefs.follow){const el=$('[data-line="'+hit+'"]');el?.scrollIntoView({block:'nearest',behavior:'smooth'})}
  }
  const cur=lastLineTimings[hit];
  const pct=Math.max(0,Math.min(100,((t-cur.start)/Math.max(.1,cur.end-cur.start))*100));
  all('.lineBar').forEach((bar,i)=>{bar.style.width=i===hit?pct+'%':'0%'});
  if(prefs.wordHighlight){
    const wHit=cur.words.findIndex(w=>t>=w.start&&t<w.end);
    if(wHit!==activeWordIdx){
      activeWordIdx=wHit;
      const lineEl=$('[data-line="'+hit+'"]');
      if(lineEl)lineEl.querySelectorAll('.wTok').forEach((sp,wi)=>{
        sp.classList.toggle('activeWord',wi===wHit);
        sp.classList.toggle('pastWord',wHit>=0&&wi<wHit);
      });
    }
  }
}

/* ===== VIEWS ===== */
function topBar(){
  const dotTitle=engineState==='ready'?'Blood Phonetic Engine · Ready Offline':engineState==='loading'?'Loading Blood Index…':'Engine Unavailable';
  return '<header><div class="row"><button id="menu" class="mobile square" aria-label="Open Sidebar">'+icon('side')+'</button>'+logo+
    '<span id="engineDot" class="engineDot'+(engineState==='loading'?' loading':engineState==='err'?' err':'')+'" title="'+dotTitle+'"></span></div>'+
    '<nav aria-label="Workspace">'+Object.entries(pages).map(([k,ic])=>'<button data-page="'+k+'" '+(page===k?'class="active" aria-current="page"':'')+'>'+icon(ic)+pageLabels[k]+'</button>').join('')+'</nav>'+
    '<div class="actions"><button id="Focus" title="Focus Mode">'+icon('focus')+'<span>'+(focus?'Exit Focus':'Focus')+'</span></button><button id="Export" class="soft" title="Export Lyrics">'+icon('down')+'<span>Export</span></button></div></header>';
}
function sideBar(){
  const p=curProj(),s=curSong();
  const albums=albumProjects();
  const solo=standaloneProjEntry();
  const cueMeta=i=>Number.isFinite(sectionCues.get(idx+'-'+i))?fmt(sectionCues.get(idx+'-'+i)):'';
  return '<aside>'+
    '<div class="between railTitle"><strong>Library</strong>'+square('fold','side',folded?'Expand Sidebar':'Collapse Sidebar')+'</div>'+
    '<div class="railScroll">'+
      '<div class="railSection"><div class="subhead">Albums &amp; EPs'+square('AddProj','plus','New Album / EP')+'</div>'+
        albums.map(({p:ap,i:pi})=>'<button class="albumRowBtn '+(pi===projIdx?'active':'')+'" data-proj="'+pi+'" title="'+esc(ap.name)+'">'+icon('music')+'<span class="clip">'+esc(ap.name)+'</span><span class="countMeta">'+ap.songs.length+'</span></button>').join('')+
      '</div>'+
      '<div class="railSection songsSection"><div class="subhead">'+(p.kind==='Standalone'?'Standalone Songs':esc(p.name)+' Songs')+square('AddSong','plus','New Song')+'</div><div class="songList">'+
        p.songs.map((tr,i)=>'<button data-song="'+i+'" title="'+esc(tr.title)+'" class="'+(i===songIdx?'active':'')+'"><span class="songDot"></span><span class="clip">'+esc(tr.title)+'</span></button>').join('')+
        '<button class="newSongInline" id="inlineNewSong">'+icon('plus')+'<span>New Song</span></button>'+
      '</div></div>'+
      (solo&&p.kind!=='Standalone'?'<div class="railSection songsSection"><div class="subhead">Standalone Songs'+square('AddSolo','plus','New Standalone Song')+'</div><div class="songList">'+
        (solo.p.songs.length?solo.p.songs.map((tr,i)=>'<button data-solo="'+solo.i+':'+i+'" title="'+esc(tr.title)+'"><span class="songDot"></span><span class="clip">'+esc(tr.title)+'</span></button>').join(''):'<small style="padding:2px 9px">No Standalone Songs Yet</small>')+
      '</div></div>':'')+
      '<div class="railSection"><div class="subhead">Sections'+square('Add','plus','Add Section')+'</div><div class="parts">'+
        s.sections.map((sec,i)=>'<button data-section="'+i+'" title="'+esc(sec)+'" class="'+(i===section?'active':'')+'">'+icon(['notes','wave','notes','music'][i]||'notes')+'<span class="clip">'+esc(sec)+'</span>'+(cueMeta(i)?'<span class="metaBadge">'+cueMeta(i)+'</span>':'')+'</button>').join('')+
      '</div></div>'+
    '</div>'+
    '<div class="railFooter"><div class="railFooterLabel">Your Studio</div>'+
      '<button class="railLink '+(page==='album'?'active':'')+'" data-page="album">'+icon('music')+'<span>Album View</span></button>'+
      '<button class="railLink '+(page==='vault'?'active':'')+'" data-page="vault">'+icon('vault')+'<span>Artist KB</span></button>'+
      '<button class="railLink '+(page==='intel'?'active':'')+'" data-page="intel">'+icon('spark')+'<span>Intel &amp; Voice</span></button>'+
      '<button class="railLink '+(page==='settings'?'active':'')+'" data-page="settings">'+icon('gear')+'<span>Settings</span><span class="statusDot '+(activeEndpoint()?'':'off')+'"></span></button>'+
    '</div></aside>';
}
function renderAc(){
  const ed=$('#editor'),mirror=$('#lyricGhost'),dock=$('#completionDock');
  if(!ed||!mirror||!dock)return;
  mirror.replaceChildren();
  mirror.hidden=true;
  const active=Boolean(currentDraft());
  dock.hidden=!active;
  $('#acToggle').setAttribute('aria-expanded',String(active));
  if(!active)return;
  const item=completion;
  if(item.status==='offline'){
    dock.innerHTML='<span>Add a lyric or a few lines to Track KB for local suggestions.</span><button id="acOpenModels">Model Settings</button>';
    $('#acOpenModels').onclick=()=>{settingsTab='models';navigate('settings')};
    return;
  }
  if(item.status!=='ready'){
    dock.textContent=item.status==='loading'?'Drafting Continuation…':item.error;
    return;
  }
  dock.innerHTML='<pre class="completionExcerpt"></pre><div class="completionActions"><span id="draftOrigin"></span><button id="acceptDraft">Accept <kbd>Tab</kbd></button><button id="dismissDraft">Dismiss <kbd>Esc</kbd></button></div>';
  const excerpt=$('.completionExcerpt');
  excerpt.textContent=item.text.trim();
  $('#draftOrigin').textContent=item.label;
  $('#acceptDraft').onmousedown=$('#dismissDraft').onmousedown=e=>e.preventDefault();
  $('#acceptDraft').onclick=acceptDraft;
  $('#dismissDraft').onclick=clearDraft;
  if(item.at!==ed.value.length)return;
  mirror.style.height=ed.clientHeight+'px';
  const text=document.createElement('div');
  text.className='lyricGhostText';
  text.style.width=ed.clientWidth+'px';
  const ghost=document.createElement('span');
  ghost.className='lyricGhostSuggestion';
  ghost.textContent=item.text;
  text.append(document.createTextNode(ed.value),ghost);
  mirror.append(text);
  excerpt.classList.add('completionSrOnly');
  text.style.transform='translateY('+(-ed.scrollTop)+'px)';
  mirror.hidden=false;
  const bounds=ghost.getBoundingClientRect(),frame=ed.getBoundingClientRect();
  if(bounds.bottom>frame.bottom||bounds.top<frame.top){
    mirror.hidden=true;
    excerpt.classList.remove('completionSrOnly');
  }
}

function songView(){
  const s=curSong();
  const kbCount=(s.wikiSnippets||[]).length;
  const aw=getAudioWindowSummary(section);
  const awPill=aw.hasAudio?'<span class="audioWindowPill">'+esc(aw.window)+' · '+aw.bpm+' BPM · '+esc(aw.energyLevel)+'</span>':'';
  return '<article class="song panel">'+
    hero(s.title,'Song Draft · Local Offline Workspace',true,(awPill+(kbCount?'<span class="badge mint">'+kbCount+' Wiki Context</span>':'')))+
    '<div class="sectionHead"><b>'+esc(s.sections[section])+'</b><div class="row">'+
      '<button id="openTrackKb" class="soft" style="height:30px;padding:0 10px;font-size:12px">'+icon('vault')+'Track KB</button>'+
      '<button id="acToggle" aria-expanded="false" aria-controls="completionDock">'+icon('spark')+'Autocomplete</button>'+
      square('editSection','pen','Rename Section')+
    '</div></div>'+
    '<div class="editorWrap"><textarea id="editor" class="lyrics" aria-label="Lyrics" spellcheck="false" placeholder="Write Your Lyrics Here…">'+esc(s.lyrics[section]||'')+'</textarea><div class="lyricGhost" id="lyricGhost" aria-hidden="true" hidden></div><div class="completionDock" id="completionDock" role="status" hidden></div></div>'+
    '<div class="between tools"><button id="find">'+icon('map')+'Explore Word <kbd>Ctrl + Space</kbd></button><small id="counts"></small></div></article>';
}
function mapPanel(){
  const big=page==='explore';
  return '<section class="panel map">'+
    (big?'<form class="search">'+icon('search')+'<input id="lookup" aria-label="Word to Explore" value="'+esc(root)+'"><button class="solid">Explore</button></form>'+savedRailHtml():
    '<div class="subtabs">'+[['Map','Map','map'],['Rhymes','Rhymes','wave'],['Dictionary','Dictionary','book'],['Wiki','Wiki','wiki']].map(([k,l,ic])=>'<button data-sub="'+k+'" class="'+(sub===k?'active':'')+'">'+icon(ic)+l+'</button>').join('')+'</div>'+savedRailHtml())+
    '<div class="legend"><span style="--tone:var(--blue)">Rhymes</span><span style="--tone:var(--mint)">Imagery</span><span style="--tone:var(--hot)">Related</span></div>'+
    '<div class="graph"></div><div class="results"></div>'+
    '<div class="pick"><div class="row">'+square('Back','back','Previous Word')+'<b>'+esc(root)+'</b></div><div class="row"><button id="Pin" class="soft">'+icon('save')+'<span>'+(pinned.includes(root)?'Saved':'Save')+'</span></button><button id="Insert" class="solid">'+icon('plus')+'Insert</button></div></div></section>';
}
function renderMapContent(){
  const g=$('.graph'),res=$('.results');if(!g||!res)return;
  const big=page==='explore',show=big||sub==='Map',d=lookupCache;
  if($('.pick b'))$('.pick b').textContent=root;
  if($('#Back'))$('#Back').disabled=!historyWords.length;
  for(const id of ['#Pin','#Insert'])if($(id))$(id).disabled=!root;
  if($('#Pin span'))$('#Pin span').textContent=pinned.includes(root)?'Saved':'Save';
  if(big&&$('#lookup'))$('#lookup').value=root;

  const nodes=[
    ...d.exact.slice(0,4).map(x=>({w:x.word,t:0})),
    ...d.syn.slice(0,2).map(w=>({w,t:1})),
    ...d.related.slice(0,2).map(w=>({w,t:2}))
  ];
  g.hidden=!show;if($('.legend'))$('.legend').hidden=!show;res.hidden=show;
  if(show){
    if(engineState==='loading'&&!nodes.length){
      g.innerHTML='<div class="mapEmpty"><div><strong>Loading Blood Index…</strong>Indexing Dictionary and WordNet 3.1 Locally in Your Browser.</div></div>';
    }else if(!nodes.length){
      g.innerHTML='<div class="mapEmpty"><div><strong>No Map Connections Yet</strong>Try a Common Word Like “Rain”, “Light”, or “Night” to Explore Rhymes and Imagery.</div></div>';
    }else{
      const pts=[[24,16],[66,13],[84,35],[81,69],[60,87],[26,83],[15,58],[15,34]];
      let paths='',btns='';
      for(let i=0;i<3;i++)paths+='<ellipse cx="50" cy="50" rx="'+(16+i*11)+'" ry="'+(16+i*11)+'" stroke="#ffffff12" fill="none" stroke-dasharray="3 5" vector-effect="non-scaling-stroke"/>';
      nodes.forEach((n,i)=>{
        const [x,y]=pts[i%pts.length],tone='var('+tones[n.t]+')';
        paths+='<path d="M50 50 Q'+((x+50)/2+(y-50)*.24)+' '+((50+y)/2-(x-50)*.24)+' '+x+' '+y+'" stroke="'+tone+'" opacity=".78" fill="none" stroke-width="1.6" vector-effect="non-scaling-stroke"/>';
        btns+='<button class="node" data-pivot="'+esc(n.w)+'" style="--tone:'+tone+';left:'+x+'%;top:'+y+'%">'+esc(n.w)+'</button>';
      });
      g.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+paths+'</svg>'+btns+'<button id="hub" class="node center" style="left:50%;top:50%">'+esc(root)+'</button>';
      $('#hub').onclick=()=>$('#Pin').click();
    }
  }else if(sub==='Rhymes'){
    const list=[...d.exact.slice(0,6),...d.slant.slice(0,4)];
    if(engineState==='loading'&&!list.length){
      res.innerHTML='<div class="layerBox"><h4>Rhyme Matches <span class="badge gold">Loading…</span></h4><div class="skelList"><div class="skelRow"></div><div class="skelRow"></div><div class="skelRow"></div><div class="skelRow"></div></div></div>';
    }else{
      res.innerHTML='<div class="layerBox"><h4>Rhyme Matches <span class="badge blue">Context Ranked</span></h4>'+(list.map(x=>'<div class="rhymeRow"><div><b>'+esc(x.word)+'</b><div class="meta">'+esc(x.why)+'</div></div><button class="soft" style="height:28px;padding:0 10px;font-size:11px" data-pivot="'+esc(x.word)+'">Explore</button></div>').join('')||'<p style="margin:0">No Relevant Rhymes Found for “'+esc(root)+'”. Try Picking Another Word or Checking the Map.</p>')+'</div>';
    }
  }else if(sub==='Dictionary'){
    res.innerHTML=wordInfoHtml(false);
  }else{
    const ov=kb.overrides.find(o=>o.word.toLowerCase()===root);
    const tr=curSong();
    const s0=d.senses[0];
    const snipText=d.idioms[0]?.definition||s0?.definition||'';
    res.innerHTML='<div class="layerBox"><h4>Wiki &amp; Context Notes <span class="badge gold">Feeds Autocomplete</span></h4>'+
      (s0?'<p style="margin:0"><b style="color:var(--ink)">Definition:</b> '+esc(s0.definition)+'</p>':'')+
      (d.idioms.length?d.idioms.slice(0,4).map(x=>'<p style="margin:0"><b style="color:var(--ink)">'+esc(x.term)+':</b> '+esc(x.definition)+'</p>').join(''):'<p style="margin:0">No Idioms Recorded Locally for “'+esc(root)+'”.</p>')+
      '<div class="between" style="margin-top:4px;gap:8px;flex-wrap:wrap"><small>Feeds into “'+esc(tr.title)+'”</small><button class="solid" style="height:30px;padding:0 12px;font-size:12px" id="wikiAddToTrack">'+icon('plus')+'Insert to Track KB</button></div></div>'+
      '<div class="layerBox"><h4>How You Say It</h4><div class="between"><span class="ipa">'+esc(ov?ov.say:'Default Dictionary')+'</span><button class="pillBtn" data-page="vault">Edit in Artist KB</button></div></div>';
    if($('#wikiAddToTrack'))$('#wikiAddToTrack').onclick=()=>{
      if(!Array.isArray(tr.wikiSnippets))tr.wikiSnippets=[];
      const text=snipText||'Reference Motif for '+root;
      tr.wikiSnippets.push({term:root,text});
      tr.notes=(tr.notes?tr.notes+'\n':'')+'• '+root+': '+text;
      saveProjects();notify('Inserted “'+root+'” Into '+tr.title+' Track KB.');render();
    };
  }
  if(big&&$('.details'))$('.details').innerHTML=wordInfoHtml(true);
}
function wordInfoHtml(full){
  const d=lookupCache,ov=kb.overrides.find(o=>o.word.toLowerCase()===root);
  const s0=d.senses[0];
  const tr=curSong();
  if(engineState==='loading'&&!s0&&!d.exact.length){
    return '<div><div class="between"><h2>'+esc(root)+'</h2><span class="badge gold">Loading…</span></div><div class="skelList" style="margin-top:10px"><div class="skelLine" style="width:92%"></div><div class="skelLine" style="width:74%"></div></div></div><hr><div class="skelList"><div class="skelRow"></div><div class="skelRow"></div></div>';
  }
  const emptyDef='No Definition Found Locally for “'+esc(root)+'”.';
  const blocks=[
    '<div><div class="between"><h2>'+esc(root)+'</h2><span class="ipa">'+esc(ov?ov.say:(beats(d.exact[0]?.syllables)||'Dictionary'))+'</span></div>'+
    (s0?'<p style="margin-top:6px"><b style="color:var(--ink)">'+esc(s0.pos.charAt(0).toUpperCase()+s0.pos.slice(1))+'</b> — '+esc(s0.definition)+'</p>':'<p style="margin-top:6px">'+emptyDef+'</p>')+'</div>'
  ];
  if(d.exact.length)blocks.push('<div><h3>Exact Rhymes</h3><div class="choices">'+d.exact.slice(0,8).map(x=>'<button class="tag" style="--tone:var(--blue)" data-pivot="'+esc(x.word)+'">'+esc(x.word)+'</button>').join('')+'</div></div>');
  if(d.syn.length)blocks.push('<div><h3>Synonyms &amp; Imagery</h3><div class="choices">'+d.syn.slice(0,8).map(w=>'<button class="tag" style="--tone:var(--mint)" data-pivot="'+esc(w)+'">'+esc(w)+'</button>').join('')+'</div></div>');
  if(full){
    blocks.push('<div class="layerBox"><h4>Idioms &amp; Song Context <span class="badge blue">Local</span></h4>'+
      (d.idioms.length?d.idioms.slice(0,3).map(x=>'<div><b style="font-size:12px;color:var(--ink)">'+esc(x.term)+'</b><p>'+esc(x.definition)+'</p></div>').join(''):'<p>'+(engineState==='loading'?'Loading Idioms…':'No Idioms Recorded Locally for This Term.')+'</p>')+
      '<div class="between" style="margin-top:4px"><small>Add to “'+esc(tr.title)+'” Writing Context</small><button class="pillBtn" id="exploreAddWiki">'+icon('plus')+'Insert to Track KB</button></div></div>');
  }
  return blocks.join('<hr>');
}
function pivot(w,back=false){
  const cw=cleanWord(w);if(!cw)return;
  if(!back&&root!==cw)historyWords.push(root);
  runLookup(cw);
  if(!$('.map')||focus)navigate('explore');
}

function rehearseView(){
  const s=curSong();lastLineTimings=computeLineTimings(s);
  const cdPct=cdLeft>0&&cdTotal>0?Math.max(0,Math.min(100,((cdTotal-cdLeft)/cdTotal)*100)):0;
  const cdPill=cdLeft>0?'<span class="cdInline">Count-In '+cdLeft+'s <button id="cdCancel">Cancel</button></span>':'<span class="badge '+(prefs.countIn?'blue':'neutral')+'">'+(prefs.countIn?prefs.countIn+'s Count-In':'Count-In Off')+'</span>';
  const modePill=idx<0?'<span class="badge gold">Beat Preview</span>':'';
  const aw=getAudioWindowSummary(section);
  const awPill=aw.hasAudio?'<span class="audioWindowPill">'+esc(aw.window)+' · '+aw.bpm+' BPM · '+esc(aw.energyLevel)+'</span>':'';
  return '<article class="stage panel">'+hero(s.title,'Rehearse · '+s.sections[section]+' · '+s.bpm+' BPM',false,'<div class="row" style="gap:6px;flex-wrap:wrap">'+awPill+modePill+cdPill+'</div>')+
    (cdLeft>0?'<div class="cdBarTrack"><div class="cdBarFill" style="width:'+cdPct+'%"></div></div>':'')+
    '<div class="performance">'+(lastLineTimings.map((ln,i)=>
      '<button class="'+(i===activeLine?'current'+(cdLeft>0?' cueing':''):'')+'" data-line="'+i+'">'+
        '<span class="lineText">'+ln.words.map((wt,wi)=>'<span class="wTok" data-w="'+wi+'">'+esc(wt.w)+'</span>').join(' ')+'</span>'+
        '<span class="lineTiming">'+(ln.cued?'<span class="cueDot" title="Cued to Audio"></span>':'')+fmt(ln.start)+' · '+ln.syl+' syl</span>'+
        '<span class="lineBar" id="lbar-'+i+'"></span></button>'
    ).join('')||'<p style="padding:12px">Add Lyrics in Write to Rehearse This Section.</p>')+'</div>'+
    '<div class="between tools"><button id="lastLine" class="soft">'+icon('prev')+'Previous Line</button><button id="cueLineBtn" class="solid" style="height:32px;padding:0 14px">'+icon('clock')+'Cue Current Line</button><button id="nextLine" class="soft">Next Line'+icon('next')+'</button></div></article>'+
    '<div class="queue panel"><div class="between"><h2>Track Queue</h2>'+square('addTrack','plus','Add Audio')+'</div>'+
    (queue.length?queue.map((f,i)=>'<button class="trackItem '+(i===idx?'active':'')+'" data-track="'+i+'">'+icon(i===idx?'wave':'music')+'<span class="clip">'+esc(f.name)+'</span></button>').join(''):'<button id="emptyTrack" class="soft" style="height:36px;width:100%">'+icon('upload')+'Choose a Backing Track</button>')+
    '<hr><div><h3>Pre-Roll Countdown</h3><div class="countStrip">'+[0,3,4,5,8].map(n=>'<button data-count="'+n+'" class="'+(prefs.countIn===n?'active':'')+'">'+(n?n+'s':'Off')+'</button>').join('')+'</div></div>'+
    '<hr><div class="between"><b>Section Cues</b><small>Start Time</small></div>'+
    s.sections.map((sec,i)=>'<button class="cue '+(i===section?'active':'')+'" data-section="'+i+'"><span class="clip">'+esc(sec)+'</span><span>'+fmt(sectionCues.get(idx+'-'+i))+'</span></button>').join('')+
    '<div class="row" style="margin-bottom:4px"><button id="setCue" class="solid">Set Cue</button><button id="clearCue" class="soft">Clear Cues</button></div>'+
    '<hr><div class="between"><b>Cadence &amp; Scratch Take</b><small id="bpmRead">'+esc(s.bpm)+' BPM</small></div>'+
    '<div class="row"><button id="tapBpm" class="soft" style="flex:1">Tap BPM</button><button id="recBtn" class="'+(isRecording?'solid':'soft')+'" style="flex:1">'+icon('mic')+(isRecording?'Stop Take':'Record Take')+'</button></div>'+
    (recUrl?'<div class="takeCard"><div class="takeMeta"><b>Latest Scratch Take</b><span class="badge mint">Ready</span></div><audio controls src="'+recUrl+'" aria-label="Scratch Take Playback"></audio><div class="takeActions"><button class="pillBtn" id="dlTakeBtn">'+icon('down')+'Download</button><button class="pillBtn" id="delTakeBtn">Discard</button></div></div>':'')+
    '<div class="row" style="gap:5px;flex-wrap:wrap"><button class="pillBtn" id="expLrc">LRC</button><button class="pillBtn" id="expSrt">SRT</button><button class="pillBtn" id="expCue">Cue Sheet</button></div></div>';
}

function albumView(){
  const p=curProj(),s=curSong();
  const albums=albumProjects();
  const solo=standaloneProjEntry();
  return '<section class="panel vaultShell">'+hero(p.name,p.kind+' · '+p.songs.length+' '+(p.songs.length===1?'Song':'Songs'),false,'<button class="solid" id="albNewSong">'+icon('plus')+'New Song</button>')+
    '<div class="projSwitch">'+
      albums.map(({p:pr,i})=>'<button data-proj="'+i+'" class="'+(i===projIdx?'active':'')+'">'+esc(pr.name)+' ('+pr.songs.length+')</button>').join('')+
      (solo?'<button data-proj="'+solo.i+'" class="'+(solo.i===projIdx?'active':'')+'">Standalone ('+solo.p.songs.length+')</button>':'')+
      '<button id="albNewProj" class="soft" style="height:30px;padding:0 11px;font-size:12px">'+icon('plus')+'New Album / EP</button></div>'+
    '<div class="albumGroupLabel">'+(p.kind==='Standalone'?'Standalone Singles & Sketches':'Tracklist — '+esc(p.name))+'</div>'+
    '<div class="albumTracks">'+(p.songs.length?p.songs.map((tr,i)=>
      '<div class="trackCard '+(i===songIdx?'active':'')+'" data-pick-song="'+i+'">'+
        '<div class="trackMeta"><b>'+esc(tr.title)+'</b><small>'+tr.sections.length+' '+(tr.sections.length===1?'Section':'Sections')+' · '+tr.bpm+' BPM · '+esc(tr.status)+'</small></div>'+
        '<div class="trackActions"><button class="moveBtn" title="Move Up" aria-label="Move Up" data-move="'+i+':-1" '+(i===0?'disabled':'')+'>↑</button><button class="moveBtn" title="Move Down" aria-label="Move Down" data-move="'+i+':1" '+(i===p.songs.length-1?'disabled':'')+'>↓</button><button class="'+(i===songIdx?'primaryRowBtn':'')+'" data-open-song="'+i+':write">Write</button><button data-open-song="'+i+':rehearse">Rehearse</button></div></div>'
    ).join(''):'<div class="mapEmpty" style="height:180px"><div><strong>No Songs Yet</strong>Click “New Song” Above to Start Writing.</div></div>')+'</div></section>'+
    '<article class="panel"><div class="albumPreview"><div class="between"><div><small>Quick Preview · '+esc(p.name)+'</small><h2 style="margin:4px 0 0;font-size:22px">'+esc(s.title)+'</h2></div>'+
    '<select class="statusSelect" id="songStatusSel" aria-label="Song Status">'+['Draft','In Progress','In Rehearsal','Final'].map(st=>'<option value="'+st+'" '+(s.status===st?'selected':'')+'>'+st+'</option>').join('')+'</select></div>'+
    '<div class="choices">'+s.sections.map(sec=>'<span class="badge neutral">'+esc(sec)+'</span>').join('')+((s.wikiSnippets||[]).length?'<span class="badge mint">'+s.wikiSnippets.length+' Wiki Context</span>':'')+'</div>'+
    '<div class="albumPreviewScroll"><pre>'+esc(s.sections.map((sec,i)=>sec+'\n'+(s.lyrics[i]||'')).join('\n\n'))+'</pre></div>'+
    '<div class="between"><button class="soft" data-open-song="'+songIdx+':rehearse">'+icon('mic')+'Rehearse</button><button class="solid" data-open-song="'+songIdx+':write">'+icon('pen')+'Open in Write</button></div></div></article>';
}

function vaultView(){
  const tr=curSong(),q=kbQuery.trim().toLowerCase();
  const hits=[];
  if(q){
    for(const pr of projects){for(const sg of pr.songs){sg.sections.forEach((sec,i)=>{for(const ln of String(sg.lyrics[i]||'').split('\n')){if(ln.trim()&&ln.toLowerCase().includes(q))hits.push({src:pr.name+' / '+sg.title+' / '+sec,line:ln.trim()})}})}}
  }
  const wordCount=s=>String(s||'').trim().split(/\s+/).filter(Boolean).length;
  let inner='';
  if(kbTab==='bio'){
    const wc=wordCount(kb.voice);
    inner='<div class="vaultGrid fullEditor">'+
      '<div class="group vaultEditorCard"><h3><span>'+icon('vault')+'Artist World &amp; Knowledge Base</span><span class="badge '+(kbDirty?'gold':'mint')+'" id="kbStatusBadge">'+(kbDirty?'Unsaved Changes':'Feeds Autocomplete')+'</span></h3>'+
        '<div class="settingsTwo">'+
          '<div class="field"><label for="kbName">Stage Name / Persona</label><input id="kbName" type="text" placeholder="Your Artist Name" value="'+esc(kb.name)+'"></div>'+
          '<div class="field"><label for="kbLang">Primary Lyric Languages</label><input id="kbLang" type="text" value="'+esc(kb.languages)+'"></div>'+
        '</div>'+
        '<div class="kbEditorWrap"><div class="kbToolbar"><div class="kbToolbarLeft">'+
          ['Themes','Imagery','Vocabulary','References','Phrases to Avoid'].map(t=>'<button class="pillBtn" data-kbinsert="\\n## '+t+'\\n- ">+ '+t+'</button>').join('')+
        '</div><small id="kbWordCount">'+wc+' Words · '+(kb.voice||'').length+' Characters</small></div>'+
        '<div class="field kbEditorField"><label for="kbVoice" hidden>Artist Notes</label><textarea id="kbVoice" class="kbEditor" placeholder="Write As Much As You Want Here — Your Story, Recurring Imagery, Tone, Influences, Slang, Phrases You Love, Clichés You Avoid…">'+esc(kb.voice)+'</textarea></div></div>'+
        '<div class="kbEditorFooter"><small>Saved in This Browser. Export JSON to Share With MCP.</small><button class="solid" id="saveKb">Save Changes</button></div></div>'+
    '</div>';
  }else if(kbTab==='track'){
    const wc=wordCount(tr.notes);
    const snips=tr.wikiSnippets||[];
    inner='<div class="vaultGrid fullEditor">'+
      '<div class="group vaultEditorCard"><h3><span>'+icon('music')+'Track Knowledge Base · '+esc(tr.title)+'</span><span class="badge blue">Per-Song Context</span></h3>'+
        '<div class="projSwitch" style="padding:0">'+curProj().songs.map((sg,i)=>'<button data-song-kb="'+i+'" class="'+(i===songIdx?'active':'')+'">'+esc(sg.title)+'</button>').join('')+'</div>'+
        '<div class="settingsTwo">'+
          '<div class="field"><label for="trMood">Mood, Energy &amp; Sonic Palette</label><input id="trMood" type="text" placeholder="e.g. Nocturnal, Calm Cadence, Warm Bass" value="'+esc(tr.mood||'')+'"></div>'+
          '<div class="field"><label for="trAvoid">Words or Clichés to Avoid</label><input id="trAvoid" type="text" placeholder="e.g. neon, hustle, broken heart" value="'+esc(tr.avoid||'')+'"></div>'+
        '</div>'+
        (snips.length?'<div class="field"><label>Active Wiki Context (Feeds Autocomplete &amp; Next-Line Ideas)</label><div class="contextChipList">'+snips.map((sn,i)=>'<div class="contextChip"><span title="'+esc(sn.text)+'"><b>'+esc(sn.term)+':</b> '+esc(sn.text.slice(0,48))+'</span><button data-del-wiki="'+i+'" aria-label="Remove '+esc(sn.term)+'">×</button></div>').join('')+'</div></div>':'')+
        '<div class="kbEditorWrap"><div class="kbToolbar"><div class="kbToolbarLeft">'+
          ['Story','Characters','Imagery','References'].map(t=>'<button class="pillBtn" data-trinsert="\\n## '+t+'\\n- ">+ '+t+'</button>').join('')+
        '</div><small id="trWordCount">'+wc+' Words · '+(tr.notes||'').length+' Characters</small></div>'+
        '<div class="field kbEditorField"><label for="trNotes" hidden>Track Notes</label><textarea id="trNotes" class="kbEditor" aria-describedby="trWikiHelp" placeholder="Describe What This Track Is About, Characters, Scenes, References, and Wiki Snippets…">'+esc(tr.notes||'')+'</textarea></div></div>'+
        '<div class="kbEditorFooter"><small id="trWikiHelp">Wiki Entries Saved in Write or Explore Appear Here.</small><button class="solid" id="saveTrackKb">Save Track KB</button></div></div>'+
    '</div>';
  }else{
    inner='<div class="vaultGrid">'+
      '<div class="group"><h3><span>'+icon('notes')+'Custom Pronunciations</span></h3>'+
        '<div class="cardList">'+kb.overrides.map((o,i)=>'<div class="miniCard"><div><b>'+esc(o.word)+'</b><small>Applies To: '+esc(o.scope)+'</small></div><div class="row" style="gap:6px"><span class="ipa">'+esc(o.say)+'</span><button class="square" data-del-ov="'+i+'" title="Remove" aria-label="Remove">×</button></div></div>').join('')+'</div>'+
        '<div class="row" style="gap:6px"><input id="ovWord" type="text" placeholder="Word" style="flex:1;background:var(--deep);border:1px solid var(--edge2);border-radius:9px;padding:7px 10px"><input id="ovSay" type="text" placeholder="e.g. LAY-gohs" style="flex:1;background:var(--deep);border:1px solid var(--edge2);border-radius:9px;padding:7px 10px"><button class="solid" id="addOv" style="height:34px">Add</button></div></div>'+
      '<div class="group"><h3><span>'+icon('search')+'Search Past Lines &amp; Library</span><span class="badge mint">Offline Index</span></h3>'+
        '<div class="row" style="gap:8px"><input id="kbSearch" type="text" value="'+esc(kbQuery)+'" placeholder="Search Across All Albums, Songs &amp; Lyrics…" style="flex:1;background:var(--deep);border:1px solid var(--edge2);border-radius:10px;padding:8px 12px"><button class="soft" id="kbSearchBtn" style="height:36px">Search</button></div>'+
        (q?'<div class="cardList">'+(hits.length?hits.slice(0,12).map(h=>'<div class="miniCard"><div><b>'+esc(h.line)+'</b><small>'+esc(h.src)+'</small></div></div>').join(''):'<small>No Lines Match “'+esc(kbQuery)+'”.</small>')+'</div>':'<small>Type a Word or Phrase to Search Every Song in Your Local Library.</small>')+
      '</div></div>';
  }
  return '<div class="panel vaultShell">'+hero('Artist KB','Personal & Per-Track Knowledge Base')+
    '<div class="kbBar"><div class="kbTabs"><button data-kbtab="bio" class="'+(kbTab==='bio'?'active':'')+'">Artist Bio &amp; Notes</button><button data-kbtab="track" class="'+(kbTab==='track'?'active':'')+'">Track KB ('+esc(tr.title)+')</button><button data-kbtab="search" class="'+(kbTab==='search'?'active':'')+'">Pronunciations &amp; Search</button></div><div class="row"><button class="soft" id="impKbBtn">Import JSON</button><button class="solid" id="expKbBtn">Export JSON</button></div></div>'+
    inner+'<input id="impKbFile" type="file" accept="application/json" hidden></div>';
}

function intelView(){
  const sw=(k,t)=>'<label class="pref">'+t+'<input data-pref="'+k+'" type="checkbox" role="switch" '+(prefs[k]?'checked':'')+'></label>';
  const ep=activeEndpoint();
  return '<div class="panel vaultShell">'+hero('Intel & Voice','Optional Assistance · Human Voice First',false,ep?'<span class="badge blue">Active: '+esc(ep.name)+'</span>':'')+
    '<div class="intelGrid">'+
      '<div class="group"><h3><span>'+icon('spark')+'Writing Assistance Switches</span><button class="pillBtn" data-settings="models">Configure Model</button></h3>'+
        '<p>Works Without a Model by Default. Generated Lines Go Into an Alternate Draft — Never Over Your Lyrics.</p>'+
        sw('aiCliche','Cliché Detector (Local Rules)')+sw('aiRepetition','Repetition &amp; Density Flags')+sw('aiVocab','Vocabulary Stretch Suggestions')+sw('aiMetaphor','Metaphor &amp; Imagery Prompts')+sw('aiQuestions','Writer’s Reflection Questions')+sw('aiRewrite','Selected Line Rewrites (Model)')+sw('aiBar','Bar Completion (Model)')+sw('aiVerse','Whole Verse Alt-Draft (Model)')+'</div>'+
      '<div style="display:grid;gap:16px">'+
        '<div class="group"><h3><span>'+icon('shield')+'Outbound Privacy Gate</span><span class="badge mint">'+(ep?'Ready on Approval':'0 Bytes Sent')+'</span></h3>'+
          '<div class="excerptBox">'+(ep?'Active Model: '+esc(ep.name)+' ('+esc(ep.modelName||'No Model Set')+'). Autocomplete sends context when you request a draft, or on Enter if enabled in Writing & Autocomplete. This preview uses the end of the current section.':'Nothing leaves your device unless you configure a model and request a draft. Below is the context payload that stays local:')+'</div>'+
          '<div class="payloadPreview" id="privacyPayloadPreview">'+esc(JSON.stringify(buildModelPayload(),null,2))+'</div></div>'+
        '<div class="group"><h3><span>'+icon('mic')+'Audio &amp; AI Voice Tone</span><button class="soft" style="height:30px;padding:0 11px;font-size:12px" id="voiceUpload">'+icon('upload')+'Upload Vocal Take</button></h3>'+
          '<div class="voiceDials">'+dial('Tone','VTone',0,1,.05,prefs.voiceTone)+dial('Cadence','VCad',0,1,.05,prefs.voiceCadence)+dial('Mix','VMix',0,1,.05,prefs.voiceMix)+'</div>'+
          '<div class="dialHint">Drag Up / Down to Adjust · Double-Click to Reset</div>'+
          sw('voicePermission','Confirm Artist Voice Permission')+'</div></div></div></div>';
}

function settingsView(){
  const toggle=(k,t)=>'<label class="pref">'+t+'<input data-pref="'+k+'" type="checkbox" role="switch" '+(prefs[k]?'checked':'')+'></label>';
  const slider=(k,t,min,max,step)=>'<label class="pref">'+t+'<output>'+prefs[k]+'</output><input type="range" data-pref="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+prefs[k]+'"></label>';
  const tabs=[['writing','pen','Writing & Autocomplete'],['rehearsal','mic','Rehearsal & Countdown'],['languages','globe','Languages & Profiles'],['mcp','terminal','MCP & CLI'],['models','spark','Models & Dictionaries'],['appearance','tune','Appearance & Workspace']];
  let body='';
  if(settingsTab==='writing'){
    body='<div class="settingsTwo"><div class="group"><h3><span>'+icon('pen')+'Editor Typography</span></h3>'+slider('font','Text Size (px)',16,30,1)+slider('spacing','Line Spacing',1.3,2.3,.05)+toggle('serif','Serif Lyric Font')+'<div class="sample">The last bus leaves a ribbon of light</div></div>'+
      '<div class="group"><h3><span>'+icon('spark')+'Autocomplete &amp; Next-Line Ideas</span></h3><label class="pref">Suggestion Trigger<select data-pref="acMode">'+[['auto','Auto Inline (On Enter)'],['manual','Manual (Ctrl + Space)'],['off','Off']].map(([v,l])=>'<option value="'+v+'" '+(prefs.acMode===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label>'+toggle('modelOnEnter','Send Context to Active Model on Enter')+'<div class="codeBox"><span>Ctrl + Space → Draft Continuation</span><span>Tab → Insert</span></div><p>Suggestions Rank Using Your Active Song Lyrics, Track KB, Artist KB, Wiki Notes, and Rhyme Scheme.</p></div></div>';
  }else if(settingsTab==='rehearsal'){
    body='<div class="settingsTwo"><div class="group"><h3><span>'+icon('clock')+'Pre-Roll Countdown</span></h3><div class="pref"><span>Default Countdown</span><div class="countStrip">'+[0,3,4,5,8].map(n=>'<button data-count="'+n+'" class="'+(prefs.countIn===n?'active':'')+'">'+(n?n+'s':'Off')+'</button>').join('')+'</div></div>'+slider('prompt','Prompter Lyric Size (px)',20,48,1)+toggle('follow','Auto-Follow Active Line')+toggle('wordHighlight','Word-Level Timing Highlight')+'</div>'+
      '<div class="group"><h3><span>'+icon('wave')+'Audio Timing &amp; Waveform</span></h3>'+slider('latency','Device Latency Offset (ms)',-150,150,5)+toggle('preview','Show Sample Waveform Preview')+'<p>Click “Cue Current Line” in Rehearse While Audio Plays to Stamp Exact Timing Anchors.</p></div></div>';
  }else if(settingsTab==='languages'){
    body='<div class="settingsTwo"><div class="group"><h3><span>'+icon('globe')+'Locale &amp; Lyric Profiles</span></h3><label class="pref">Interface Locale<select data-pref="locale"><option value="en" '+(prefs.locale==='en'?'selected':'')+'>English</option><option value="fr" '+(prefs.locale==='fr'?'selected':'')+'>Français (Planned)</option></select></label><label class="pref">Default Lyric Language<select data-pref="lyricLang"><option value="en-NG" '+(prefs.lyricLang==='en-NG'?'selected':'')+'>Nigerian English / Mixed</option><option value="en" '+(prefs.lyricLang==='en'?'selected':'')+'>English</option><option value="pcm" '+(prefs.lyricLang==='pcm'?'selected':'')+'>Nigerian Pidgin (Planned)</option></select></label></div>'+
      '<div class="group"><h3><span>'+icon('notes')+'Pronunciation &amp; Style Notes</span></h3><div class="field"><label for="styleNotes">Regional Accent or Delivery Guidance</label><textarea id="styleNotes" placeholder="e.g. Soft vowel endings, blend English and local idioms naturally…">'+esc(prefs.styleNotes||'')+'</textarea></div><small>Saved Automatically and Shown as Context When Exploring Terms.</small></div></div>';
  }else if(settingsTab==='mcp'){
    body='<div class="settingsTwo"><div class="group"><h3><span>'+icon('terminal')+'Local MCP Server &amp; Scopes</span><span class="badge '+(prefs.mcpEnabled?'mint':'neutral')+'">'+(prefs.mcpEnabled?'Enabled':'Disabled')+'</span></h3>'+toggle('mcpEnabled','Enable Local MCP Server')+toggle('mcpPublicDict','Public Dictionary Access')+toggle('mcpPrivateKb','Private Artist KB Reads')+toggle('mcpExternal','External Network Calls (Read-Only)')+toggle('mcpWrites','Draft &amp; File Writes')+'</div>'+
      '<div class="group"><h3><span>'+icon('copy')+'Local Server Command</span></h3><div class="codeBox"><code>node mcp/server.mjs'+(prefs.mcpPrivateKb?' --allow-kb --kb artist-kb.json':'')+'</code><button class="soft" style="height:26px;padding:0 9px;font-size:11px" id="copyMcp">'+icon('copy')+'Copy</button></div><div class="choices" style="margin-top:4px"><span class="badge blue">Rhyme Lookup</span><span class="badge blue">Pronunciation Analysis</span><span class="badge blue">Dictionary Lookup</span><span class="badge mint">Word Map</span><span class="badge gold">Artist KB Search</span></div></div></div>';
  }else if(settingsTab==='models'){
    const act=activeEndpoint();
    const editEp=prefs.endpoints.find(e=>e.id===editingEndpointId)||act||prefs.endpoints[0];
    if(editEp)editingEndpointId=editEp.id;
    const statusBadge=st=>st==='connected'?'<span class="badge mint">Connected</span>':st==='err'?'<span class="badge err">Error</span>':'<span class="badge neutral">Not Tested</span>';
    const choices=modelList.length?modelList:[];
    body='<div class="settingsTwo">'+
      '<div class="group"><h3><span>'+icon('spark')+'OpenAI-Compatible Endpoints</span><button class="pillBtn" id="addEndpointBtn">'+icon('plus')+'Add Endpoint</button></h3>'+
        '<div class="cardList">'+
          '<div class="endpointRow '+(prefs.activeEndpointId==='none'?'active':'')+'"><div><b>Offline Blood Only</b><small>100% Local · Zero Network Calls</small></div><button class="'+(prefs.activeEndpointId==='none'?'solid':'soft')+'" style="height:28px;padding:0 10px;font-size:11px" data-use-ep="none">'+(prefs.activeEndpointId==='none'?'Active':'Use')+'</button></div>'+
          prefs.endpoints.map(ep=>'<div class="endpointRow '+(prefs.activeEndpointId===ep.id?'active':'')+'"><div class="epInfo"><b>'+esc(ep.name)+'</b><small>'+esc(ep.modelName||'No Model Selected')+'</small><small class="epUrl">'+esc(ep.baseUrl)+'</small></div><div class="row" style="gap:6px;flex:none">'+statusBadge(ep.status)+'<button class="soft" style="height:28px;padding:0 9px;font-size:11px" data-edit-ep="'+esc(ep.id)+'">Edit</button><button class="'+(prefs.activeEndpointId===ep.id?'solid':'soft')+'" style="height:28px;padding:0 10px;font-size:11px" data-use-ep="'+esc(ep.id)+'">'+(prefs.activeEndpointId===ep.id?'Active':'Use')+'</button></div></div>').join('')+
        '</div>'+
        (editEp?'<hr style="border:0;border-top:1px solid var(--edge);margin:4px 0">'+
          '<div class="between"><b style="font-size:13px">Configure Endpoint: '+esc(editEp.name)+'</b>'+(!editEp.useProxy?'<button class="soft" style="height:26px;padding:0 9px;font-size:11px" id="delEndpointBtn">'+icon('trash')+'Remove</button>':'')+'</div>'+
          '<div class="field"><label for="cfgName">Endpoint Name</label><input id="cfgName" type="text" value="'+esc(editEp.name)+'"></div>'+
          '<div class="field"><label for="cfgUrl">Base URL (OpenAI /v1 Compatible)</label><input id="cfgUrl" type="url" placeholder="http://localhost:11434/v1" value="'+esc(editEp.baseUrl)+'" '+(editEp.useProxy?'disabled':'')+'></div>'+
          (!editEp.useProxy?'<div class="field"><label for="cfgKey">API Key (Stored Only in This Browser)</label><div class="row" style="gap:6px"><input id="cfgKey" type="'+(modelKeyVisible?'text':'password')+'" placeholder="sk-..." value="'+esc(editEp.apiKey||'')+'" style="flex:1"><button class="soft" id="toggleKey" style="height:34px;padding:0 10px">'+(modelKeyVisible?'Hide':'Show')+'</button></div></div>':'<small>Uses the Local Server Proxy (OPENAI_BASE_URL &amp; OPENAI_API_KEY env vars) — API Key Stays Off the Browser.</small>')+
          '<div class="field"><label for="cfgModel">Model Name / ID</label><input id="cfgModel" type="text" list="modelChoices" placeholder="e.g. llama-3.1-8b-instruct" value="'+esc(editEp.modelName||'')+'"><datalist id="modelChoices">'+choices.map(m=>'<option value="'+esc(m)+'"></option>').join('')+'</datalist></div>'+
          '<div class="row" style="flex-wrap:wrap"><button class="soft" id="fetchModelsBtn">Fetch Models</button><button class="solid" id="testModelBtn">Test Connection</button><button class="soft" id="activateEditEpBtn">'+(prefs.activeEndpointId===editEp.id?'Currently Active':'Set Active Model')+'</button></div>'+
          (modelStatus?'<small style="color:'+(editEp.status==='err'?'var(--hot)':'var(--mint)')+'">'+esc(modelStatus)+'</small>':'')
        :'')+
      '</div>'+
      '<div style="display:grid;gap:16px">'+
        '<div class="group"><h3><span>'+icon('check')+'Active Model Summary</span>'+statusBadge(act?act.status:'connected')+'</h3>'+
          '<div class="kvGrid">'+
            '<div class="kvRow"><span class="kvKey">Provider</span><span class="kvVal">'+esc(act?act.name:'Offline Blood Engine Only')+'</span></div>'+
            '<div class="kvRow"><span class="kvKey">Base URL</span><span class="kvVal mono">'+esc(act?act.baseUrl:'Local Browser (WASM)')+'</span></div>'+
            '<div class="kvRow"><span class="kvKey">Active Model</span><span class="kvVal mono">'+esc(act?(act.modelName||'Not Selected'):'CMUdict + WordNet 3.1')+'</span></div>'+
            '<div class="kvRow"><span class="kvKey">Status</span><span class="kvVal">'+esc(act?(act.lastMessage||(act.status==='connected'?'Connected':'Not Tested Yet')):'Ready Offline')+'</span></div>'+
          '</div></div>'+
        '<div class="group"><h3><span>'+icon('book')+'Local Engine &amp; Dictionaries</span></h3>'+
          '<div class="miniCard"><div><b>Blood Phonetic Engine</b><small>Offline Rhyme &amp; Syllable Index</small></div><span class="badge mint">'+(engineState==='ready'?'Loaded':'Loading')+'</span></div>'+
          '<div class="miniCard"><div><b>English Pronunciation Dictionary</b><small>135,166 Offline Entries</small></div><span class="badge mint">Loaded</span></div>'+
          '<div class="miniCard"><div><b>WordNet 3.1 Dictionary</b><small>Offline Definitions, Synonyms &amp; Idioms</small></div><span class="badge mint">Loaded</span></div>'+
          '<div class="between" style="margin-top:4px"><small>Import Custom Pronunciation Pack (JSON)</small><button class="soft" id="impDictBtn">Import Pack</button></div><input id="impDictFile" type="file" accept="application/json" hidden>'+
        '</div></div></div>';
  }else{
    body='<div class="settingsTwo">'+
      '<div class="group"><h3><span>'+icon('tune')+'Interface &amp; Display</span></h3>'+
        toggle('bounce','Motion &amp; Transitions')+
        '<div class="pref"><span>Sidebar State</span><button id="railToggle" class="soft" style="height:30px;padding:0 12px">'+(folded?'Expand':'Collapse')+'</button></div>'+
        '<label class="pref">Lyric Canvas Font<select id="canvasFontSel"><option value="sans" '+(!prefs.serif?'selected':'')+'>Geist Sans</option><option value="serif" '+(prefs.serif?'selected':'')+'>Instrument Serif</option></select></label>'+
      '</div>'+
      '<div class="group"><h3><span>'+icon('shield')+'Workspace Backup</span></h3>'+
        '<p>All Albums, Songs, Track Notes, Wiki Context, and Artist KB Data Stay Stored Locally in This Browser.</p>'+
        '<div class="row" style="flex-wrap:wrap"><button id="expAllJson" class="solid">'+icon('down')+'Export All JSON</button><button id="exp2" class="soft">Export Active Song</button><button id="reset" class="soft">Restore Defaults</button></div>'+
      '</div></div>';
  }
  return '<div class="panel settingsShell">'+hero('Settings','BloodRhymes v0.10.0 · Workspace & Models')+
    '<div class="settingsLayout"><div class="settingsNav">'+tabs.map(([k,ic,l])=>'<button data-stab="'+k+'" class="'+(settingsTab===k?'active':'')+'">'+icon(ic)+l+'</button>').join('')+'</div><div class="settingsBody">'+body+'</div></div></div>';
}

function deck(){
  const playInner=cdLeft>0?String(cdLeft):icon((!audio.paused||previewPlaying)?'pause':'play');
  const spdLabel=(rate%1===0?rate.toFixed(1):rate.toFixed(2))+'×';
  return '<div class="deck">'+
    '<div class="album">'+
      '<div class="track"><div class="miniCover">'+icon('music')+'</div><div class="name"><b></b><span></span></div></div>'+
      '<button id="Upload" class="deckUploadIcon" title="Add Backing Audio" aria-label="Add Audio">'+icon('upload')+'<span>Audio</span></button>'+
    '</div>'+
    '<div class="deckCenter">'+
      '<div class="deckWaveRow">'+
        '<div class="transport"><button id="Previous" title="Previous Track" aria-label="Previous Track">'+icon('prev')+'</button><button class="play'+(cdLeft>0?' counting':'')+'" aria-label="'+(cdLeft>0?'Cancel Countdown':'Play or Pause')+'">'+playInner+'</button><button id="Next" title="Next Track" aria-label="Next Track">'+icon('next')+'</button></div>'+
        '<div class="timeline"><div class="wave"><canvas></canvas><input id="seek" aria-label="Seek" type="range" min="0" max="1" value="0" step=".0001"></div></div>'+
      '</div>'+
      '<div class="time">'+
        '<span id="clock">0:00</span>'+
        '<div class="timeControls">'+
          '<button id="a">Set A</button>'+
          '<button id="b">Set B</button>'+
          '<button id="loop">'+icon('loop')+'<span>Loop</span></button>'+
          '<button id="countQuick" class="countBtn '+(prefs.countIn?'on':'')+'">'+icon('clock')+'<span>'+(prefs.countIn?prefs.countIn+'s':'Off')+'</span></button>'+
          '<button id="speedPill" class="compactOnly" title="Cycle Playback Speed" aria-label="Speed">'+spdLabel+'</button>'+
          '<button id="mutePill" class="compactOnly" title="Toggle Mute" aria-label="Volume">'+icon('sound')+'</button>'+
        '</div>'+
        '<span id="duration">–:––</span>'+
      '</div>'+
    '</div>'+
    '<div class="controls">'+
      '<div class="dialWrap speedDial">'+dial('Speed','Speed',.5,1.5,.01,rate)+'</div>'+
      '<div class="dialWrap loopInDial">'+dial('Loop In','Loopin',0,.98,.01,start)+'</div>'+
      '<div class="volume"><div class="scale">'+icon('sound')+'<span>Volume</span></div><input type="range" id="volume" aria-label="Volume" min="0" max="1" step=".01" value="'+vol+'"></div>'+
    '</div>'+
  '</div>';
}

/* ===== AUDIO & NON-BLOCKING COUNTDOWN ===== */
function stopCountdown(rerender=true){clearInterval(cdTimer);cdTimer=null;cdLeft=0;cdTotal=0;if(rerender)render()}
function beginPlayback(){
  if(idx<0){
    previewPlaying=true;previewStartPerf=performance.now();
    render();tickPreviewClock();
    notify('Playing Beat Preview at '+curSong().bpm+' BPM.');
    return;
  }
  if(loop&&(audio.currentTime<audio.duration*start||audio.currentTime>=audio.duration*end))audio.currentTime=audio.duration*start;
  audio.play().catch(err=>{$('.name span').textContent='Cannot Play: '+(err?.name||'Format');notify('Playback Blocked: '+(err?.message||'Try WAV or MP3'))});
}
function startPlayWithCountdown(){
  if(cdLeft>0){stopCountdown(true);notify('Countdown Cancelled.');return}
  if(!audio.paused){audio.pause();return}
  if(previewPlaying){previewOffset=currentPlaybackTime();stopPreviewClock();render();return}
  const secs=prefs.countIn||0;
  if(!secs){beginPlayback();return}
  cdLeft=secs;cdTotal=secs;render();
  cdTimer=setInterval(()=>{
    cdLeft--;
    if(cdLeft<=0){stopCountdown(false);beginPlayback();render()}
    else render();
  },1000);
}
let analyzer;
async function load(i){
  stopPreviewClock();
  if(!queue.length){$('#upload').click();return}
  idx=(i+queue.length)%queue.length;let f=queue[idx];
  const loadKey=songAudioKey();
  audio.pause();audio.src=URL.createObjectURL(f);audio.playbackRate=rate;peaks=null;start=0;end=1;loop=false;saveCurrentSongAudio();render();
  try{
    analyzer??=new AudioContext();let decoded=await analyzer.decodeAudioData(await f.arrayBuffer());if(songAudioKey()!==loadKey||queue[idx]!==f)return;
    const data=decoded.getChannelData(0),chunk=Math.max(1,Math.floor(data.length/700));
    peaks=Array.from({length:700},(_,j)=>{let v=0;for(let p=j*chunk;p<(j+1)*chunk;p+=9)v=Math.max(v,Math.abs(data[p]||0));return v});
    const tl=analyzeAudioBuffer(decoded,curSong().bpm);
    audioTimelines.set(idx,tl);
    saveCurrentSongAudio();
    if(tl.bpmSource==='detected'&&!curSong().bpmLocked)notify('Audio Analyzed · '+tl.estimatedBpm+' BPM · '+tl.sections.length+' Dynamic Sections');
    paint();if(page==='rehearse'||page==='write')render();
  }catch{if(queue[idx]===f)$('.name span').textContent='Waveform Unavailable'}
}
function paint(){
  let canvas=$('canvas');if(!canvas)return;let r=canvas.getBoundingClientRect();if(!r.width)return;
  let w=canvas.width=Math.round(r.width*2),h=canvas.height=Math.round(r.height*2),ctx=canvas.getContext('2d');
  let t=audio.currentTime/audio.duration||0;
  if(!peaks&&!prefs.preview)return;
  const tl=audioTimelines.get(idx);
  if(tl&&tl.durationSec>0){
    for(const seg of tl.sections){
      if(seg.avgEnergy>=0.6){ctx.fillStyle='rgba(214,51,76,0.12)';ctx.fillRect(w*(seg.start/tl.durationSec),0,w*((seg.end-seg.start)/tl.durationSec),h)}
      else if(seg.avgEnergy<0.32){ctx.fillStyle='rgba(140,176,245,0.06)';ctx.fillRect(w*(seg.start/tl.durationSec),0,w*((seg.end-seg.start)/tl.durationSec),h)}
    }
  }
  if(loop){ctx.fillStyle='#3a0f1c';ctx.fillRect(w*start,0,w*(end-start),h)}
  for(let x=0;x<w;x+=7){
    let i=x/7,v=peaks?peaks[Math.floor(x/w*700)]:.14+.8*Math.abs(Math.sin(i*1.173)*Math.cos(i*.29))*(.6+.4*Math.cos(i*.07));
    ctx.fillStyle=peaks?(x/w<t?'#f21b45':'#a1a1ac'):(x/w<.35?'#ee2249':'#797987');
    ctx.globalAlpha=peaks?.94:.84;ctx.fillRect(x,h*(1-v)/2,4,Math.max(3,h*v));
  }
  ctx.globalAlpha=1;ctx.fillStyle='#ff4265';ctx.fillRect(w*(peaks?t:.35),0,3,h);
  for(let pos of [start,end])ctx.fillRect(Math.min(w-2,w*pos),0,2,h);
}
const ro=new ResizeObserver(paint);
function bindDials(){
  all('.dial').forEach(d=>{
    let range=d.querySelector('input'),ring=d.querySelector('.ring');if(!range||!ring)return;
    range.oninput=()=>{
      if(range.id==='Speed'){audio.playbackRate=rate=+range.value;ring.firstChild.textContent=rate.toFixed(2)+'×'}
      else if(range.id==='Loopin'){start=Math.min(end-.02,+range.value);range.value=start;ring.firstChild.textContent=Math.round(start*100)+'%';paint()}
      else{let k=range.id==='VTone'?'voiceTone':range.id==='VCad'?'voiceCadence':'voiceMix';prefs[k]=+range.value;savePrefs();ring.firstChild.textContent=Math.round(+range.value*100)+'%'}
      ring.style.setProperty('--angle',270*(range.value-range.min)/(range.max-range.min)+'deg');
    };
    ring.onpointerdown=e=>{e.preventDefault();let y=e.clientY,v=+range.value;ring.setPointerCapture(e.pointerId);ring.onpointermove=ev=>{range.value=v+(y-ev.clientY)/160;range.oninput()};ring.onlostpointercapture=()=>ring.onpointermove=null};
    ring.ondblclick=()=>{range.value=range.id==='Speed'?1:0;range.oninput()};
    range.oninput();
  });
}
function bindDeck(){
  const w=$('.wave');if(!w)return;ro.disconnect();ro.observe(w);
  $('.name b').textContent=queue[idx]?.name||'Backing Track';
  $('.name span').textContent=idx<0?(prefs.preview?'Waveform Preview':'Local Audio'):(idx+1)+' of '+queue.length;
  $('#Upload').onclick=()=>$('#upload').click();$('#Previous').onclick=()=>load(idx-1);$('#Next').onclick=()=>load(idx+1);
  $('.play').onclick=startPlayWithCountdown;
  $('#volume').oninput=e=>audio.volume=vol=+e.target.value;audio.volume=vol;
  $('#seek').oninput=e=>{if(audio.duration)audio.currentTime=audio.duration*+e.target.value;paint()};
  w.onmousemove=e=>{
    const tl=audioTimelines.get(idx);if(!tl||!tl.durationSec)return;
    const rect=w.getBoundingClientRect();const pct=Math.max(0,Math.min(1,(e.clientX-rect.left)/Math.max(1,rect.width)));
    const sec=Math.min(tl.energyCurve.length-1,Math.floor(pct*tl.durationSec));
    const bar=Math.floor((sec*tl.estimatedBpm)/240)+1;
    w.title=fmt(sec)+' · Bar '+bar+' · Energy '+Math.round((tl.energyCurve[sec]||0)*100)+'%';
  };
  $('#loop').onclick=()=>{loop=!loop;updateDeck()};
  $('#countQuick').onclick=()=>{const seq=[0,3,4,5,8];prefs.countIn=seq[(seq.indexOf(prefs.countIn)+1)%seq.length];savePrefs();render()};
  if($('#speedPill'))$('#speedPill').onclick=()=>{const seq=[0.75,1,1.25,1.5];rate=seq[(seq.indexOf(rate)+1)%seq.length];audio.playbackRate=rate;const sp=$('#Speed');if(sp){sp.value=rate;sp.oninput?.()}$('#speedPill').textContent=(rate%1===0?rate.toFixed(1):rate.toFixed(2))+'×'};
  if($('#mutePill'))$('#mutePill').onclick=()=>{audio.muted=!audio.muted;$('#mutePill').classList.toggle('on',audio.muted);notify(audio.muted?'Audio Muted':'Audio Unmuted')};
  $('#a').onclick=()=>{if(!audio.duration)return notify('Add Audio to Set Loop Points.');start=Math.min(end-.02,audio.currentTime/audio.duration,.98);render()};
  $('#b').onclick=()=>{if(!audio.duration)return notify('Add Audio to Set Loop Points.');end=Math.min(1,Math.max(start+.02,audio.currentTime/audio.duration));updateDeck()};
  bindDials();updateDeck();
}
function updateDeck(){
  if(!$('#clock'))return;
  if(loop&&audio.duration&&audio.currentTime>=end*audio.duration&&!audio.paused)audio.currentTime=start*audio.duration;
  if(page==='rehearse'&&!audio.paused&&idx>=0)updateRehearseTracking(currentPlaybackTime());
  $('#clock').textContent=fmt(idx>=0?audio.currentTime:previewOffset);$('#duration').textContent=fmt(audio.duration);
  $('#seek').value=audio.currentTime/audio.duration||0;$('#loop').classList.toggle('on',loop);
  $('#a').textContent=start&&audio.duration?'A '+fmt(start*audio.duration):'Set A';
  $('#b').textContent=end<1&&audio.duration?'B '+fmt(end*audio.duration):'Set B';
  paint();
}
audio.ontimeupdate=audio.onloadedmetadata=updateDeck;
audio.onplay=()=>{stopPreviewClock();if($('.play')&&cdLeft<=0)$('.play').innerHTML=icon('pause')};
audio.onpause=()=>{if($('.play')&&cdLeft<=0)$('.play').innerHTML=icon('play')};
audio.onended=()=>{if(loop){audio.currentTime=audio.duration*start;audio.play()}};
$('#upload').onchange=e=>{let pos=queue.length;queue.push(...e.target.files);e.target.value='';if(queue.length>pos)load(pos)};

/* ===== CORE HELPERS ===== */
function applyPrefs(){
  app.style.setProperty('--font',prefs.font+'px');app.style.setProperty('--spacing',prefs.spacing);app.style.setProperty('--prompter',prefs.prompt+'px');
  app.classList.toggle('serif',prefs.serif);app.classList.toggle('reduced',!prefs.bounce);savePrefs();
}
function navigate(k){if(k!=='rehearse')stopPreviewClock();page=k;focus=false;if(mobile.matches)folded=true;render()}
function toggleRail(){folded=!folded;app.classList.toggle('folded',folded)}
function saveCurrentSongAudio(){
  const k=songAudioKey();
  songAudioMap.set(k,{
    queue:[...queue],idx,peaks,start,end,loop,recUrl,
    audioSrc:audio.getAttribute('src')||'',
    currentTime:audio.currentTime||0,
    sectionCues,audioTimelines
  });
}
function restoreSongAudio(pi,si){
  const k=songAudioKey(pi,si);
  const st=songAudioMap.get(k);
  if(st){
    queue=[...st.queue];idx=st.idx;peaks=st.peaks;start=st.start;end=st.end;loop=st.loop;recUrl=st.recUrl;
    sectionCues=st.sectionCues;audioTimelines=st.audioTimelines;
    if(st.audioSrc){audio.src=st.audioSrc;audio.playbackRate=rate;audio.volume=vol;try{audio.currentTime=st.currentTime||0}catch{}}
    else{audio.removeAttribute('src');audio.load()}
  }else{
    queue=[];idx=-1;peaks=null;start=0;end=1;loop=false;recUrl=null;
    sectionCues=new Map();audioTimelines=new Map();
    audio.removeAttribute('src');audio.load();
  }
}
function switchSong(pi,si,dest){
  stopPreviewClock();
  stopCountdown(false);
  if(isRecording&&recorder){try{recorder.stop()}catch{}isRecording=false}
  audio.pause();
  if(curProj()?.songs[songIdx])saveCurrentSongAudio();
  previewOffset=0;
  projIdx=pi;songIdx=si;section=0;activeLine=0;activeWordIdx=-1;
  restoreSongAudio(pi,si);
  if(dest)page=dest;
  render();
  scheduleAnalyze();
}
function openNewSongDialog(dest=projIdx){
  onboarding={dest,prompt:'',brief:null};
  render();
  $('#songBrief')?.focus();
}
function briefFromPrompt(prompt){
  const titleMatch=prompt.match(/\b(?:called|titled|title:)\s+["“]([^"”\n]+)["”]/i);
  const subject=prompt.replace(/^(?:i want to |i'm trying to |please )?(?:write|make|create|draft)\s+(?:an?\s+)?/i,'')
    .replace(/^.*?\b(?:song|track|verse|rap|hook|ballad|chorus)\s+about\s+/i,'')
    .split(/[\n.!?;,]|\s+(?:in the style of|with a|at \d+)\s+/i)[0].trim();
  const title=titleMatch?.[1]||subject.split(/\s+/).slice(0,6).join(' ')
    .replace(/\b[a-z]/gi,m=>m.toUpperCase());
  const mood=(prompt.match(/\b(?:wistful|dark|gentle|somber|angry|calm|intimate|playful|euphoric|reflective|restless|hopeful|melancholic|tense|romantic|nostalgic|defiant|quiet|raw)\b/gi)||[])
    .map(s=>s.toLowerCase()).filter((s,i,a)=>a.indexOf(s)===i).join(', ');
  const bpm=Number(prompt.match(/\b(\d{2,3})\s*bpm\b/i)?.[1]);
  const anchors=[...new Set((subject.toLowerCase().match(/[\p{L}]{3,}/gu)||[])
    .filter(w=>!isFillerWord(w)))].slice(0,6).join(', ');
  const avoid=prompt.match(/\b(?:avoid|without|no)\s+([^.!?\n]+)/i)?.[1]?.trim()||'';
  return {
    title:title.slice(0,70)||'Untitled Song',mood,avoid,bpm:bpm>=40&&bpm<=240?bpm:92,
    notes:[
      prompt?'Creative Brief: '+prompt.replace(/\s*\n\s*/g,' '):'',
      anchors?'Images to Explore: '+anchors:'',
      subject?'Writing Direction: Start with a concrete detail from '+subject.slice(0,160)+
        '. Let the next section change what that detail means.':''
    ].filter(Boolean).join('\n\n')
  };
}
function renderOnboarding(){
  const state=onboarding;
  const draft=state.brief;
  const destinations=projects.map((p,i)=>'<option value="'+i+'" '+(i===state.dest?'selected':'')+'>'+esc(p.name)+'</option>').join('');
  app.className='onboarding';
  app.dataset.page='onboarding';
  app.innerHTML='<section class="onboardCard" aria-labelledby="onboardTitle">'+
    '<div class="onboardBrand">'+logo+'</div>'+
    '<p class="onboardStep">'+(draft?'Review Your Song Brief':'Start a Song')+'</p>'+
    '<h1 id="onboardTitle">'+(draft?'Give the Song Direction':'What Are You Creating?')+'</h1>'+
    (draft?
      '<p class="onboardIntro">Edit the details below before you open the lyric editor. These notes become the context for local suggestions.</p>'+
      '<form id="onboardReview"><div class="onboardGrid">'+
      '<div class="field"><label for="onTitle">Song Title</label><input id="onTitle" type="text" maxlength="70" value="'+esc(draft.title)+'" required></div>'+
      '<div class="field"><label for="onDest">Save In</label><select id="onDest">'+destinations+'</select></div>'+
      '<div class="field"><label for="onMood">Mood &amp; Energy</label><input id="onMood" type="text" maxlength="180" value="'+esc(draft.mood)+'"></div>'+
      '<div class="field"><label for="onAvoid">Words or Clichés to Avoid</label><input id="onAvoid" type="text" maxlength="180" value="'+esc(draft.avoid)+'"></div></div>'+
      '<div class="field"><label for="onTrack">Track KB</label><textarea id="onTrack" maxlength="12000" rows="5">'+esc(draft.notes)+'</textarea></div>'+
      '<div class="field"><label for="onArtist">Artist KB <span>(Optional)</span></label><textarea id="onArtist" maxlength="12000" rows="2" placeholder="Your voice, languages, influences, or writing preferences">'+esc(draft.artist??kb.voice)+'</textarea></div>'+
      '<div class="onboardActions"><button class="solid" type="submit">Open Blank Studio</button><button id="onBack" type="button" class="soft">Edit Prompt</button></div></form>':
      '<p class="onboardIntro">A short prompt is enough. Try a story, a feeling, an image, or a tempo. The studio will turn it into a brief you can edit.</p>'+
      '<form id="onboardPrompt"><div class="field"><label for="songBrief">Song Idea</label><textarea id="songBrief" maxlength="3000" rows="5" placeholder="A wistful song about the last bus home, awake in a quiet city, at 92 BPM">'+esc(state.prompt)+'</textarea></div>'+
      '<div class="onboardActions"><button class="solid" type="submit">Prepare Song Brief</button><button id="onBlank" class="soft" type="button">Start Blank</button>'+
      (hasSongs()?'<button id="onCancel" class="soft" type="button">Back to Library</button>':'')+'</div></form>')+
    '<p class="onboardPrivacy">Your prompt and notes are processed locally in this browser.</p></section>';
  if(draft){
    $('#onBack').onclick=()=>{state.brief=null;render();$('#songBrief').focus()};
    $('#onboardReview').onsubmit=e=>{
      e.preventDefault();
      const title=$('#onTitle').value.trim();
      if(!title){$('#onTitle').focus();return}
      const pi=Number($('#onDest').value);
      const artist=$('#onArtist').value.trim();
      if(artist!==kb.voice){kb.voice=artist;saveKb()}
      startOnboardSong(pi,{...draft,title,mood:$('#onMood').value.trim(),avoid:$('#onAvoid').value.trim(),notes:$('#onTrack').value.trim()});
    };
  }else{
    $('#onboardPrompt').onsubmit=e=>{
      e.preventDefault();
      state.prompt=$('#songBrief').value.trim();
      if(!state.prompt){$('#songBrief').focus();return}
      state.brief=briefFromPrompt(state.prompt);
      render();
      $('#onTitle').focus();
      $('#onTitle').select();
    };
    $('#onBlank').onclick=()=>startOnboardSong(state.dest,briefFromPrompt(''));
    if($('#onCancel'))$('#onCancel').onclick=()=>{onboarding=null;render()};
  }
}
function startOnboardSong(pi,brief){
  const project=projects[pi];
  if(!project)return;
  const {title,bpm,mood,avoid,notes}=brief;
  project.songs.push({id:newId(),title,bpm,mood,avoid,notes,status:'Draft',sections:['Verse 1'],lyrics:[''],wikiSnippets:[]});
  lookupSeq++;
  root='';
  lookupCache={word:root,exact:[],slant:[],syn:[],related:[],senses:[],idioms:[]};
  historyWords=[];
  onboarding=null;
  saveProjects();
  switchSong(pi,project.songs.length-1,'write');
  $('#editor')?.focus();
}
function insertWord(word){
  const ed=$('#editor');
  if(!ed){const s=curSong();s.lyrics[section]=(s.lyrics[section]||'')+(s.lyrics[section]&&!/\n$/.test(s.lyrics[section])?' ':'')+word;saveProjects();page='write';render();return}
  const a=ed.selectionStart,b=ed.selectionEnd,v=ed.value;
  const isPhrase=word.includes(' ');
  const pre=a&&!/[\s\n]/.test(v[a-1])&&a===b?(isPhrase?'\n':' '):'';
  ed.value=v.slice(0,a)+pre+word+v.slice(b);
  ed.selectionStart=ed.selectionEnd=a+pre.length+word.length;
  curSong().lyrics[section]=ed.value;saveProjects();clearDraft();ed.focus();scheduleAnalyze();
}
function downloadFile(name,content,type='text/plain'){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}
function exportSong(){
  const s=curSong();downloadFile(s.title+'.txt',s.title+'\n\n'+s.sections.map((sec,i)=>sec+'\n'+(s.lyrics[i]||'')).join('\n\n'));
}
function exportLrc(){
  const s=curSong(),lines=[];
  s.sections.forEach((sec,i)=>{const base=Number.isFinite(sectionCues.get(idx+'-'+i))?sectionCues.get(idx+'-'+i):i*30;lines.push('['+fmtLrc(base)+'] '+sec);(s.lyrics[i]||'').split('\n').filter(Boolean).forEach((ln,j)=>lines.push('['+fmtLrc(base+j*4)+'] '+ln))});
  downloadFile(s.title+'.lrc',lines.join('\n'));
}
function fmtLrc(sec){const m=Math.floor(sec/60),s=Math.floor(sec%60);return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')+'.00'}
function exportSrt(){
  const s=curSong(),out=[];let n=1;
  s.sections.forEach((sec,i)=>{const base=Number.isFinite(sectionCues.get(idx+'-'+i))?sectionCues.get(idx+'-'+i):i*30;(s.lyrics[i]||'').split('\n').filter(Boolean).forEach((ln,j)=>{const a=base+j*4,b=a+3.8;out.push(`${n++}\n${fmtSrt(a)} --> ${fmtSrt(b)}\n${ln}\n`)})});
  downloadFile(s.title+'.srt',out.join('\n'));
}
function fmtSrt(sec){const h=Math.floor(sec/3600),m=Math.floor((sec%3600)/60),s=Math.floor(sec%60),ms=Math.floor((sec%1)*1000);return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')},${String(ms).padStart(3,'0')}`}
function exportCueSheet(){
  const s=curSong();downloadFile(s.title+'-cues.json',JSON.stringify({title:s.title,bpm:s.bpm,sections:s.sections.map((sec,i)=>({name:sec,cueSeconds:sectionCues.get(idx+'-'+i)??null}))},null,2),'application/json');
}
async function toggleRecord(){
  if(isRecording&&recorder){recorder.stop();isRecording=false;render();return}
  if(!navigator.mediaDevices?.getUserMedia){notify('Microphone Recording Not Available Here.');return}
  try{
    const stream=await navigator.mediaDevices.getUserMedia({
      audio:{
        echoCancellation:false,
        noiseSuppression:false,
        autoGainControl:false,
        channelCount:1,
        sampleRate:48000
      }
    });
    const recKey=songAudioKey();
    const recTitle=curSong().title;
    const recMime=typeof MediaRecorder.isTypeSupported==='function'&&MediaRecorder.isTypeSupported('audio/webm;codecs=opus')?'audio/webm;codecs=opus':'';
    recChunks=[];
    recorder=new MediaRecorder(stream,{...(recMime?{mimeType:recMime}:{}),audioBitsPerSecond:128000});
    recorder.ondataavailable=e=>{if(e.data.size)recChunks.push(e.data)};
    recorder.onstop=()=>{
      stream.getTracks().forEach(t=>t.stop());
      const url=URL.createObjectURL(new Blob(recChunks,{type:'audio/webm'}));
      if(songAudioKey()===recKey){
        if(recUrl)URL.revokeObjectURL(recUrl);
        recUrl=url;
        saveCurrentSongAudio();
      }else{
        const st=songAudioMap.get(recKey)||{queue:[],idx:-1,peaks:null,start:0,end:1,loop:false,recUrl:null,audioSrc:'',currentTime:0,sectionCues:new Map(),audioTimelines:new Map()};
        if(st.recUrl)URL.revokeObjectURL(st.recUrl);
        st.recUrl=url;
        songAudioMap.set(recKey,st);
      }
      notify('Scratch Take Ready for “'+recTitle+'”.');
      render();
    };
    recorder.start();isRecording=true;render();notify('Recording Scratch Take…');
  }catch{notify('Microphone Permission Denied.')}
}

function render(){
  if(completion)clearDraft();
  if(!hasSongs()&&!onboarding)onboarding={dest:standaloneProjEntry().i,prompt:'',brief:null};
  if(onboarding){renderOnboarding();return}
  app.className=(folded?'folded':'')+(focus?' focus':'');app.dataset.page=page;applyPrefs();
  const body=page==='write'?songView()+mapPanel():page==='explore'?mapPanel()+'<article class="panel details"></article>':page==='rehearse'?rehearseView():page==='album'?albumView():page==='vault'?vaultView():page==='intel'?intelView():settingsView();
  app.innerHTML=topBar()+sideBar()+'<div class="workspace">'+body+'</div>'+deck();
  if(page==='settings'||page==='vault'||page==='album')$('.deck').hidden=true;
  $('#menu').onclick=$('#fold').onclick=toggleRail;
  $('#AddSong').onclick=()=>openNewSongDialog(projIdx);
  if($('#inlineNewSong'))$('#inlineNewSong').onclick=()=>openNewSongDialog(projIdx);
  if($('#AddProj'))$('#AddProj').onclick=()=>{$('#projName').value='';$('#newProject').returnValue='';$('#newProject').showModal();$('#projName').focus()};
  if($('#AddSolo'))$('#AddSolo').onclick=()=>{const s=standaloneProjEntry();openNewSongDialog(s?s.i:projIdx)};
  $('#Add').onclick=()=>{$('#partName').value='';$('#newPart').returnValue='';$('#newPart').showModal();$('#partName').focus()};
  if($('#showWords'))$('#showWords').onclick=()=>navigate('explore');
  $('#Export').onclick=exportSong;
  $('#Focus').onclick=()=>{focus=!focus;page='write';render()};
  if(page==='write'){
    const ed=$('#editor');updateCounts();
    $('h1').oninput=()=>{curSong().title=$('h1').textContent;saveProjects();const ab=$('.songList button.active .clip');if(ab)ab.textContent=curSong().title};
    $('#editSection').onclick=()=>{$('#partName').value=curSong().sections[section];$('#newPart').returnValue='rename';$('#newPart').dataset.rename='1';$('#newPart').showModal();$('#partName').select()};
    $('#openTrackKb').onclick=()=>{kbTab='track';navigate('vault')};
    $('#acToggle').onclick=()=>{
      if(currentDraft()&&completion.status!=='error'){clearDraft();ed.focus();return}
      ed.focus();
      requestModelNextLines(ed);
    };
    $('#find').onclick=()=>{const c=wordUnderCaret(ed);pivot(c.word);navigate('explore')};
    $('#acToggle').disabled=prefs.acMode==='off';
    ed.oninput=e=>{
      clearDraft();
      curSong().lyrics[section]=ed.value;
      saveProjects();
      scheduleAnalyze();
      if(e.inputType==='insertLineBreak'&&prefs.acMode==='auto')requestModelNextLines(ed,prefs.modelOnEnter);
    };
    ed.onscroll=()=>{if(completion?.status==='ready')renderAc()};
    const discardStale=()=>{if(completion&&!currentDraft())clearDraft()};
    ed.onselect=ed.onkeyup=ed.onclick=discardStale;
    ed.onkeydown=e=>{
      if(e.isComposing)return;
      if((e.ctrlKey||e.metaKey)&&e.code==='Space'&&prefs.acMode!=='off'){
        e.preventDefault();
        requestModelNextLines(ed);
      }else if(e.key==='Escape'&&currentDraft()){
        e.preventDefault();
        clearDraft();
      }else if(e.key==='Tab'&&!e.shiftKey&&currentDraft()&&completion.status==='ready'){
        e.preventDefault();
        acceptDraft();
      }
    };
  }
  if(page==='explore')$('.search').onsubmit=e=>{e.preventDefault();pivot($('#lookup').value)};
  if($('.graph')){$('#Back').onclick=()=>pivot(historyWords.pop()||root,true);$('#Pin').onclick=()=>{pinned=pinned.includes(root)?pinned.filter(w=>w!==root):[...pinned,root];render()};$('#Insert').onclick=()=>insertWord(root)}
  if(page==='rehearse'){
    if($('#cdCancel'))$('#cdCancel').onclick=()=>stopCountdown(true);
    $('#lastLine').onclick=()=>{activeLine=Math.max(0,activeLine-1);render()};
    $('#nextLine').onclick=()=>{activeLine=Math.min(Math.max(0,lastLineTimings.length-1),activeLine+1);render()};
    $('#cueLineBtn').onclick=()=>{
      const t=currentPlaybackTime();
      const arr=getLineCues(lastLineTimings.length||1);
      arr[activeLine]=t;
      lineCues.set(lineCueKey(),arr);
      notify('Cued Line '+(activeLine+1)+' at '+fmt(t)+'.');
      if(activeLine+1<lastLineTimings.length)activeLine++;
      render();
    };
    $('#setCue').onclick=()=>{const t=currentPlaybackTime();sectionCues.set(idx+'-'+section,t);notify('Set '+curSong().sections[section]+' Cue at '+fmt(t)+'.');render()};
    $('#clearCue').onclick=()=>{sectionCues.delete(idx+'-'+section);lineCues.delete(lineCueKey());render()};
    $('#tapBpm').onclick=()=>{const now=performance.now();if(tapTimes.length&&now-tapTimes[tapTimes.length-1]>2500)tapTimes=[];tapTimes.push(now);if(tapTimes.length>6)tapTimes.shift();if(tapTimes.length>=2){const avg=(tapTimes[tapTimes.length-1]-tapTimes[0])/(tapTimes.length-1);curSong().bpm=Math.round(60000/avg);saveProjects();$('#bpmRead').textContent=curSong().bpm+' BPM'}};
    $('#recBtn').onclick=toggleRecord;
    if($('#dlTakeBtn'))$('#dlTakeBtn').onclick=()=>{if(!recUrl)return;const a=document.createElement('a');a.href=recUrl;a.download=(curSong().title||'scratch-take').replace(/[^a-z0-9-_]+/gi,'-')+'-take.webm';a.click()};
    if($('#delTakeBtn'))$('#delTakeBtn').onclick=()=>{if(recUrl)URL.revokeObjectURL(recUrl);recUrl=null;saveCurrentSongAudio();render();notify('Scratch Take Discarded.')};
    $('#expLrc').onclick=exportLrc;$('#expSrt').onclick=exportSrt;$('#expCue').onclick=exportCueSheet;
    $('#addTrack').onclick=()=>$('#upload').click();if($('#emptyTrack'))$('#emptyTrack').onclick=$('#addTrack').onclick;
  }
  if(page==='album'){
    $('#albNewSong').onclick=()=>openNewSongDialog(projIdx);
    $('#albNewProj').onclick=()=>{$('#projName').value='';$('#newProject').returnValue='';$('#newProject').showModal();$('#projName').focus()};
    if($('#songStatusSel'))$('#songStatusSel').onchange=e=>{curSong().status=e.target.value;saveProjects();render()};
  }
  if(page==='vault'){
    const markKbDirty=()=>{kbDirty=true;const b=$('#kbStatusBadge');if(b){b.className='badge gold';b.textContent='Unsaved Changes'}};
    if($('#kbVoice'))$('#kbVoice').oninput=e=>{markKbDirty();const wc=e.target.value.trim().split(/\s+/).filter(Boolean).length;if($('#kbWordCount'))$('#kbWordCount').textContent=wc+' Words · '+e.target.value.length+' Characters'};
    if($('#trNotes'))$('#trNotes').oninput=e=>{const wc=e.target.value.trim().split(/\s+/).filter(Boolean).length;if($('#trWordCount'))$('#trWordCount').textContent=wc+' Words · '+e.target.value.length+' Characters'};
    if($('#saveKb'))$('#saveKb').onclick=()=>{kb.name=$('#kbName').value;kb.voice=$('#kbVoice').value;kb.languages=$('#kbLang').value;kbDirty=false;saveKb();notify('Artist KB Saved Locally.');render()};
    if($('#saveTrackKb'))$('#saveTrackKb').onclick=()=>{const tr=curSong();tr.mood=$('#trMood').value;tr.avoid=$('#trAvoid').value;tr.notes=$('#trNotes').value;saveProjects();notify('Saved Track KB for “'+tr.title+'”.')};
    if($('#addOv'))$('#addOv').onclick=()=>{const w=cleanWord($('#ovWord').value),say=$('#ovSay').value.trim();if(!w||!say)return;kb.overrides.push({word:w,say,scope:'Artist Default'});saveKb();render()};
    if($('#kbSearchBtn'))$('#kbSearchBtn').onclick=()=>{kbQuery=$('#kbSearch').value;render()};
    if($('#kbSearch'))$('#kbSearch').onkeydown=e=>{if(e.key==='Enter'){kbQuery=$('#kbSearch').value;render()}};
    $('#expKbBtn').onclick=()=>downloadFile('artist-kb.json',JSON.stringify({projects,kb,pinned},null,2),'application/json');
    $('#impKbBtn').onclick=()=>$('#impKbFile').click();
    $('#impKbFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(Array.isArray(data.projects))projects=data.projects;if(data.kb)kb=data.kb;if(Array.isArray(data.pinned))pinned=data.pinned;saveProjects();saveKb();render();notify('Artist KB Backup Restored.')}catch{notify('Invalid JSON Backup File.')}};
  }
  if(page==='intel'){
    $('#voiceUpload').onclick=()=>$('#upload').click();
    all('[data-pref]').forEach(el=>el.oninput=()=>{prefs[el.dataset.pref]=el.checked;savePrefs()});
    bindDials();
  }
  if(page==='settings'){
    if($('#railToggle'))$('#railToggle').onclick=toggleRail;
    if($('#canvasFontSel'))$('#canvasFontSel').onchange=e=>{prefs.serif=e.target.value==='serif';applyPrefs()};
    if($('#expAllJson'))$('#expAllJson').onclick=()=>downloadFile('bloodrhymes-workspace.json',JSON.stringify({projects,kb,pinned,prefs},null,2),'application/json');
    if($('#reset'))$('#reset').onclick=()=>{Object.assign(prefs,structuredClone(DEFAULT_PREFS));render()};
    if($('#exp2'))$('#exp2').onclick=exportSong;
    if($('#styleNotes'))$('#styleNotes').oninput=e=>{prefs.styleNotes=e.target.value;savePrefs()};
    if($('#copyMcp'))$('#copyMcp').onclick=()=>{const cmd='node mcp/server.mjs'+(prefs.mcpPrivateKb?' --allow-kb --kb artist-kb.json':'');navigator.clipboard?.writeText(cmd);notify('MCP Command Copied.')};
    const getEditEp=()=>prefs.endpoints.find(e=>e.id===editingEndpointId)||prefs.endpoints[0];
    if($('#addEndpointBtn'))$('#addEndpointBtn').onclick=()=>{
      const id='ep-'+Date.now();
      prefs.endpoints.push({id,name:'Custom OpenAI Endpoint',kind:'openai',baseUrl:'http://localhost:8000/v1',apiKey:'',modelName:'',useProxy:false,status:'untested',lastLatencyMs:null,lastMessage:''});
      editingEndpointId=id;savePrefs();render();
    };
    if($('#delEndpointBtn'))$('#delEndpointBtn').onclick=()=>{
      const ep=getEditEp();if(!ep||ep.useProxy)return;
      prefs.endpoints=prefs.endpoints.filter(e=>e.id!==ep.id);
      if(prefs.activeEndpointId===ep.id)prefs.activeEndpointId='none';
      editingEndpointId=prefs.endpoints[0]?.id||null;savePrefs();render();
    };
    if($('#cfgName'))$('#cfgName').oninput=e=>{const ep=getEditEp();if(ep){ep.name=e.target.value;savePrefs()}};
    if($('#cfgUrl'))$('#cfgUrl').oninput=e=>{const ep=getEditEp();if(ep){ep.baseUrl=e.target.value.trim();ep.status='untested';savePrefs()}};
    if($('#cfgKey'))$('#cfgKey').oninput=e=>{const ep=getEditEp();if(ep){ep.apiKey=e.target.value;ep.status='untested';savePrefs()}};
    if($('#cfgModel'))$('#cfgModel').oninput=e=>{const ep=getEditEp();if(ep){ep.modelName=e.target.value.trim();savePrefs()}};
    if($('#toggleKey'))$('#toggleKey').onclick=()=>{modelKeyVisible=!modelKeyVisible;render()};
    if($('#activateEditEpBtn'))$('#activateEditEpBtn').onclick=()=>{const ep=getEditEp();if(!ep)return;prefs.activeEndpointId=ep.id;savePrefs();notify('Active Model Set to '+ep.name+'.');render()};
    if($('#fetchModelsBtn'))$('#fetchModelsBtn').onclick=async()=>{
      const ep=getEditEp();if(!ep)return;
      const url=ep.useProxy?'/api/proxy/models':((ep.baseUrl||'').replace(/\/+$/,'')+'/models');
      if(!ep.useProxy&&!ep.baseUrl)return notify('Enter a Base URL First.');
      modelStatus='Fetching Models…';render();
      try{
        const headers=(!ep.useProxy&&ep.apiKey)?{Authorization:'Bearer '+ep.apiKey}:{};
        const r=await fetch(url,{headers});if(!r.ok)throw Error('HTTP '+r.status);
        const j=await r.json();modelList=(j.data||[]).map(m=>m.id).filter(Boolean);
        if(!ep.modelName&&modelList[0]){ep.modelName=modelList[0];savePrefs()}
        modelStatus='Loaded '+modelList.length+' Model(s) from '+ep.name+'.';render();
      }catch(err){modelStatus='Fetch Failed: '+err.message;render()}
    };
    if($('#testModelBtn'))$('#testModelBtn').onclick=async()=>{
      const ep=getEditEp();if(!ep)return;
      const modelId=ep.modelName||'';
      const url=ep.useProxy?'/api/proxy/chat':((ep.baseUrl||'').replace(/\/+$/,'')+'/chat/completions');
      if(!modelId||(!ep.useProxy&&!ep.baseUrl))return notify('Set Model Name / ID First.');
      modelStatus='Testing Connection…';render();const t0=performance.now();
      try{
        const headers={'Content-Type':'application/json',...((!ep.useProxy&&ep.apiKey)?{Authorization:'Bearer '+ep.apiKey}:{})};
        const r=await fetch(url,{method:'POST',headers,body:JSON.stringify({model:modelId,messages:[{role:'user',content:'Reply with: OK'}],max_tokens:5})});
        if(!r.ok)throw Error('HTTP '+r.status);
        const j=await r.json();const reply=(j.choices?.[0]?.message?.content||'OK').trim().slice(0,24);
        const ms=Math.round(performance.now()-t0);
        ep.status='connected';ep.lastLatencyMs=ms;ep.lastMessage='Connected ('+ms+' ms) · '+reply;
        savePrefs();modelStatus=ep.lastMessage;render();
      }catch(err){ep.status='err';ep.lastMessage='Failed: '+err.message;savePrefs();modelStatus=ep.lastMessage;render()}
    };
    if($('#impDictBtn'))$('#impDictBtn').onclick=()=>$('#impDictFile').click();
    if($('#impDictFile'))$('#impDictFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const items=JSON.parse(await f.text());if(Array.isArray(items)){items.forEach(x=>{if(x.word&&x.say)kb.overrides.push({word:cleanWord(x.word),say:String(x.say),scope:'Custom Pack'})});saveKb();notify('Imported '+items.length+' Pronunciation Entries.')}}catch{notify('Invalid Dictionary Pack JSON.')}};
    all('[data-pref]').forEach(el=>el.oninput=()=>{prefs[el.dataset.pref]=el.type==='checkbox'?el.checked:el.type==='range'?+el.value:el.value;if(el.type==='range')el.previousElementSibling.textContent=el.value;applyPrefs();if(el.dataset.pref==='mcpEnabled'||el.dataset.pref==='mcpPrivateKb')render()});
  }
  renderMapContent();
  if($('#exploreAddWiki'))$('#exploreAddWiki').onclick=()=>{
    const tr=curSong();if(!Array.isArray(tr.wikiSnippets))tr.wikiSnippets=[];
    const text=lookupCache.senses[0]?.definition||lookupCache.idioms[0]?.definition||'Reference Motif for '+root;
    tr.wikiSnippets.push({term:root,text});tr.notes=(tr.notes?tr.notes+'\n':'')+'• '+root+': '+text;
    saveProjects();notify('Inserted “'+root+'” Into '+tr.title+' Track KB.');
  };
  if(page!=='settings'&&page!=='vault'&&page!=='album')bindDeck();
}

$('#newPart').onclose=()=>{
  const v=$('#partName').value.trim(),ren=$('#newPart').dataset.rename==='1';$('#newPart').dataset.rename='';
  if($('#newPart').returnValue!=='save'||!v)return;
  const s=curSong();if(ren)s.sections[section]=v;else{s.sections.push(v);s.lyrics.push('');section=s.sections.length-1}
  saveProjects();render();
};
$('#newProject').onclose=()=>{
  const v=$('#projName').value.trim();if($('#newProject').returnValue!=='save'||!v)return;
  const kind=$('#projKind').value||'EP';
  projects.push({id:'p-'+Date.now(),name:v,kind,songs:[]});
  saveProjects();openNewSongDialog(projects.length-1);
};

app.onclick=e=>{
  let b=e.target.closest('button');
  if(!b){const c=e.target.closest('[data-pick-song]');if(c)switchSong(projIdx,+c.dataset.pickSong,'album');return}
  const k=b.dataset;
  if(k.page)navigate(k.page);
  else if(k.stab){settingsTab=k.stab;render()}
  else if(k.kbtab){kbTab=k.kbtab;render()}
  else if(k.songKb!=null){songIdx=+k.songKb;section=0;activeLine=0;render()}
  else if(k.kbinsert){const ed=$('#kbVoice');if(ed){ed.value+=(ed.value?'\n':'')+k.kbinsert.replace(/\\n/g,'\n');ed.focus();ed.dispatchEvent(new Event('input'))}}
  else if(k.trinsert){const ed=$('#trNotes');if(ed){ed.value+=(ed.value?'\n':'')+k.trinsert.replace(/\\n/g,'\n');ed.focus();ed.dispatchEvent(new Event('input'))}}
  else if(k.delWiki!=null){curSong().wikiSnippets.splice(+k.delWiki,1);saveProjects();render()}
  else if(k.useEp){prefs.activeEndpointId=k.useEp;if(k.useEp!=='none')editingEndpointId=k.useEp;savePrefs();render()}
  else if(k.editEp){editingEndpointId=k.editEp;modelStatus='';render()}
  else if(k.settings){settingsTab=k.settings;navigate('settings')}
  else if(k.solo){const [pi,si]=k.solo.split(':').map(Number);switchSong(pi,si,page==='album'?'album':'write')}
  else if(k.proj!=null)switchSong(+k.proj,0,page==='album'?'album':page);
  else if(k.song!=null)switchSong(projIdx,+k.song,page==='album'?'album':'write');
  else if(k.openSong){const [si,dest]=k.openSong.split(':');switchSong(projIdx,+si,dest)}
  else if(k.move){const [si,d]=k.move.split(':').map(Number),a=curProj().songs,ni=si+d;if(ni>=0&&ni<a.length){[a[si],a[ni]]=[a[ni],a[si]];songIdx=ni;saveProjects();render()}}
  else if(k.delOv!=null){kb.overrides.splice(+k.delOv,1);saveKb();render()}
  else if(k.count!=null){prefs.countIn=+k.count;savePrefs();render()}
  else if(k.ac)insertWord(k.ac);
  else if(k.section!=null){section=+k.section;activeLine=0;activeWordIdx=-1;if(page!=='rehearse')page='write';render();scheduleAnalyze()}
  else if(k.pivot)pivot(k.pivot);
  else if(k.sub){sub=k.sub;all('[data-sub]').forEach(t=>t.classList.toggle('active',t===b));renderMapContent()}
  else if(k.line!=null){activeLine=+k.line;const row=lastLineTimings[activeLine];if(row){if(audio.duration&&idx>=0)audio.currentTime=Math.min(audio.duration,row.start);else previewOffset=row.start;}all('[data-line]').forEach((l,i)=>l.classList.toggle('current',i===activeLine))}
  else if(k.track!=null)load(+k.track);
};
window.addEventListener('keydown',e=>{
  if(onboarding||$('#newPart').open||$('#newProject').open)return;
  if(e.key==='Escape'&&cdLeft>0)stopCountdown(true);
});
if(hasSongs()&&!curProj().songs.length)projIdx=projects.findIndex(p=>p.songs.length);
render();
if(!onboarding)scheduleAnalyze();
})();
