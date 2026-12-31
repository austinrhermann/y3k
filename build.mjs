// npm install, then: npm run build
// Writes the whole game into one file, twice: index.html here (just double-click it) and dist/ for the website
import {build} from 'esbuild';import fs from 'fs';
const r=await build({entryPoints:['src/entry.js'],bundle:true,write:false,minify:true,format:'iife',target:'es2022',logLevel:'error'});
// the explosion sprites, plus where each one is centered
const sheet={src:'data:image/webp;base64,'+fs.readFileSync('src/fx/arcade.webp').toString('base64'),meta:JSON.parse(fs.readFileSync('src/fx/arcade.json'))};
const font=fs.readFileSync('node_modules/@fontsource/dotgothic16/files/dotgothic16-latin-400-normal.woff2').toString('base64');
const page=head=>fs.readFileSync('src/index.html','utf8').replace('%HEAD%',()=>head).replace('%FONT%',()=>font).replace('%FX%',()=>JSON.stringify(sheet)).replace('%CODE%',()=>r.outputFiles[0].text.replace(/<\/script/g,'<\\/script'));
fs.writeFileSync('index.html',page(''));
fs.mkdirSync('dist',{recursive:true});fs.cpSync('public','dist',{recursive:true});
fs.writeFileSync('dist/index.html',page('<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png">'));
console.log('index.html',(fs.statSync('index.html').size/1024|0)+' KB');
