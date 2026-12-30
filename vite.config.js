import {appPaths} from './src/navigation.js';
import {defineConfig} from 'vite';
import {readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
export default defineConfig({server:{port:5178,strictPort:true},preview:{port:4178,strictPort:true},plugins:[{name:'life-offline',apply:'build',closeBundle(){const root='dist';const walk=(d)=>readdirSync(d,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(join(d,x.name)):[join(d,x.name)]);const files=walk(root).filter(x=>!x.endsWith('/sw.js'));const hash=createHash('sha256');for(const f of files.sort())hash.update(readFileSync(f));const worker=readFileSync('scripts/sw-template.js','utf8').replace('__CACHE_VERSION__',hash.digest('hex').slice(0,20)).replace('__APP_PATHS__',JSON.stringify(appPaths)).replace('__PRECACHE__',JSON.stringify(files.map(x=>'/'+x.slice(root.length+1).replaceAll('\\','/'))));writeFileSync(join(root,'sw.js'),worker);}}]});
