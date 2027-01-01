// One worker owns the Blood runtime and its thread-bound index.
const appRoot = new URL('../../', self.location.href);
async function load(path, format) {
  const url = new URL(path, appRoot);
  const response = await fetch(url, format ? {cache:'force-cache'} : undefined);
  if (!response.ok) throw Error('Unable to load ' + path + ' (' + response.status + ')');
  if (!format) return new Uint8Array(await response.arrayBuffer());
  const stream = response.body.pipeThrough(new DecompressionStream(format));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function boot(){
  const corpus = self.bloodHostedCorpus?.();
  const dictionaries = corpus ? corpus.paths : ['corpus/cmudict.dict', 'corpus/wordnet.tsv'];
  const [{instance:{exports:e}},dict,lex] = await Promise.all([
    load('build/bloodrhymes.wasm').then(binary => WebAssembly.instantiate(binary, {})),
    ...dictionaries.map(path => load(path, corpus?.format))
  ]);
  e.__wasm_call_ctors?.();
  function put(bytes){
    const ptr=e.blood_alloc(bytes.length,16)>>>0;
    if(!ptr) throw Error('Allocation failed');
    new Uint8Array(e.memory.buffer,ptr,bytes.length).set(bytes);
    return ptr;
  }
  const d=put(dict), l=put(lex), cap=1048576, out=put(new Uint8Array(cap));
  const handle=e.open_studio(d,dict.length,l,lex.length,out,0);
  e.blood_free(d,dict.length); e.blood_free(l,lex.length);
  if(!handle) throw Error('Index unavailable');
  self.onmessage=({data:{id,text,mode}})=>{
    try{
      const b=new TextEncoder().encode(text), p=put(b);
      const n=e.lookup_index(handle,p,b.length,mode,out,cap);
      e.blood_free(p,b.length);
      if(n<0)throw Error('Query failed '+n);
      const value=n?JSON.parse(new TextDecoder().decode(new Uint8Array(e.memory.buffer,out,n))):[];
      postMessage({id,value});
    }catch(err){postMessage({id,error:String(err)});}
  };
  postMessage({ready:true});
}
boot().catch(err=>postMessage({error:String(err)}));
