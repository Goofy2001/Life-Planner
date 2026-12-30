import {appPaths,mobileTabs,pathFor} from '../src/navigation.js';
import {test} from 'node:test';import assert from 'node:assert/strict';import {spawn} from 'node:child_process';
const base='http://127.0.0.1:4180';
test('demo server, complete precache and private file blocking',async t=>{const server=spawn(process.execPath,['scripts/demo.mjs'],{stdio:['ignore','pipe','pipe']});t.after(()=>server.kill());await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Demo server start timeout')),5000);server.once('error',e=>{clearTimeout(timer);reject(e);});server.once('exit',code=>{clearTimeout(timer);reject(Error('Demo server exited: '+code));});server.stdout.once('data',()=>{clearTimeout(timer);resolve();});});const page=await fetch(base);assert.equal(page.status,200);assert.match(await page.text(),/Life Tracker/);const sw=await (await fetch(base+'/sw.js')).text();const assets=JSON.parse(sw.match(/const ASSETS=(\[.*\]);/)[1]);for(const path of assets){const r=await fetch(base+path);assert.equal(r.status,200,path);assert.ok((await r.arrayBuffer()).byteLength>0,path);}for(const path of ['/.env','/package.json','/src/cloud.js','/firestore.rules','/scripts/configure.mjs'])assert.equal((await fetch(base+path)).status,404,path);const manifest=await (await fetch(base+'/manifest.webmanifest')).json();assert.equal(manifest.display,'standalone');assert.equal(manifest.icons.length,3);
 assert.deepEqual(manifest.shortcuts.map(x=>x.url),mobileTabs.slice(1).map(pathFor));
 assert.deepEqual(JSON.parse(sw.match(/const PAGES=(\[.*\]);/)[1]),appPaths);
 for(const path of appPaths){
  const res=await fetch(base+path);
  assert.equal(res.status,200,path);
  assert.match(await res.text(),/src\/main.js/);
 }
 assert.equal((await fetch(base+'/habits/private')).status,404);
});
