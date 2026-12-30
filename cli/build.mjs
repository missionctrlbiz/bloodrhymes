import { mkdirSync, copyFileSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../',import.meta.url));
const out = join(root,'build','cli');
const corpus = join(root,'corpus');
const run = (...args) => execFileSync('blood',args,{cwd:join(root,'core'),stdio:'inherit'});
if (!execFileSync('blood',['--version'],{encoding:'utf8'}).startsWith('blood 0.0.27 ')) throw Error('Expected Blood 0.0.27');
const manifest = JSON.parse(readFileSync(join(corpus,'manifest.json')));
mkdirSync(join(out,'corpus'),{recursive:true});
for(const [name,hash] of Object.entries(manifest.sha256)) {
  if (createHash('sha256').update(readFileSync(join(corpus,name))).digest('hex')!==hash) throw Error('Checksum mismatch: '+name);
  copyFileSync(join(corpus,name),join(out,'corpus',name));
}
copyFileSync(join(corpus,'manifest.json'),join(out,'corpus','manifest.json'));
copyFileSync(join(root,'LICENSE'),join(out,'LICENSE'));
run('check','--offline');
run('test','--offline','--engine','vm');
run('test','--offline');
run('build','--offline','--release','-o',join(out,process.platform==='win32'?'bloodrhymes.exe':'bloodrhymes'));
run('build','--offline','--release','--target','wasm32-unknown-unknown','--emit','cdylib','-o',join(root,'build','bloodrhymes.wasm'));
