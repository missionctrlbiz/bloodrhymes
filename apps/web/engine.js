// One worker owns the Blood runtime and its thread-bound index.
async function load(url) {
  const r = await fetch(url);
  if (!r.ok) throw Error(url);
  return new Uint8Array(await r.arrayBuffer());
}
async function boot(){
  const [binary,dict,lex]=await Promise.all(['/build/bloodrhymes.wasm','/corpus/cmudict.dict','/corpus/wordnet.tsv'].map(path => load(new URL('../..' + path, self.location.href))));
  const {instance:{exports:e}}=await WebAssembly.instantiate(binary,{});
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
