// Build: unisce src/ in un unico file dist/index.html (pronto per artifact, browser e Capacitor)
import {readFileSync,writeFileSync,readdirSync,mkdirSync} from 'node:fs';
import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const js=readdirSync(join(root,'src/js')).filter(f=>f.endsWith('.js')).sort();
const script=js.map(f=>`/* ===== ${f} ===== */\n`+readFileSync(join(root,'src/js',f),'utf8')).join('\n');
try{new Function(script)}catch(e){console.error('Errore di sintassi:',e.message);process.exit(1)}
const html=readFileSync(join(root,'src/index.template.html'),'utf8').replace('/*@@STYLE@@*/',()=>readFileSync(join(root,'src/style.css'),'utf8')).replace('/*@@SCRIPT@@*/',()=>script);
mkdirSync(join(root,'dist'),{recursive:true});writeFileSync(join(root,'dist/index.html'),html);
// versione per CrazyGames: SDK ufficiale nel <head>, niente manifest/icone PWA (il portale ha il suo)
const cg=html.replace(/<link rel="(manifest|apple-touch-icon|icon)"[^>]*>\n?/g,'').replace('<head>','<head>\n<script>window.CG_BUILD=1</script>\n<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>');
mkdirSync(join(root,'dist-crazygames'),{recursive:true});writeFileSync(join(root,'dist-crazygames/index.html'),cg);
console.log(`dist/index.html · ${js.length} moduli · ${(html.length/1024).toFixed(1)} KB`);
