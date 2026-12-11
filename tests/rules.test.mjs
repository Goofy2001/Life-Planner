import {before,after,beforeEach,test} from 'node:test';import {readFileSync} from 'node:fs';import {initializeTestEnvironment,assertFails,assertSucceeds} from '@firebase/rules-unit-testing';import {doc,collection,getDoc,getDocs,setDoc,deleteDoc,serverTimestamp,writeBatch} from 'firebase/firestore';
let env;const owner='test-life-owner';const path=(db,uid=owner)=>doc(db,'owners',uid,'vault','main');const data=(revision=1)=>({format:1,salt:'AAAAAAAAAAAAAAAAAAAAAA==',iv:'AAAAAAAAAAAAAAAA',ciphertext:'AAAAAAAAAAAAAAAAAAAAAA==',revision,updatedAt:serverTimestamp()});const account=(uid=owner,provider='google.com')=>env.authenticatedContext(uid,{firebase:{sign_in_provider:provider,identities:{}}}).firestore();
before(async()=>{env=await initializeTestEnvironment({projectId:'demo-life-tracker',firestore:{host:'127.0.0.1',port:8186,rules:readFileSync('firestore.rules.template','utf8').replaceAll('__OWNER_UID__',owner)}});});after(async()=>{await env?.cleanup();});beforeEach(async()=>env.clearFirestore());
test('owner can create read update with next revision',async()=>{const db=account();await assertSucceeds(setDoc(path(db),data()));await assertSucceeds(getDoc(path(db)));await assertSucceeds(setDoc(path(db),data(2)));});
test('unauthenticated denied',async()=>{const db=env.unauthenticatedContext().firestore();await assertFails(getDoc(path(db)));await assertFails(setDoc(path(db),data()));});
test('other Google account denied even on its own UID',async()=>{const db=account('intruder');await assertFails(getDoc(path(db)));await assertFails(setDoc(path(db,'intruder'),data()));});
test('non-Google owner denied',async()=>{const db=account(owner,'password');await assertFails(getDoc(path(db)));await assertFails(setDoc(path(db),data()));});
test('unexpected fields, invalid size, invalid revision, timestamp denied',async()=>{const db=account();for(const invalid of [{...data(),plaintext:'secret'},{...data(),iv:'bad'},data(2),{...data(),updatedAt:new Date(0)}])await assertFails(setDoc(path(db),invalid));await assertSucceeds(setDoc(path(db),data()));await assertFails(setDoc(path(db),data(1)));await assertFails(setDoc(path(db),data(3)));});
test('no listing, delete or arbitrary collections',async()=>{const db=account();await assertSucceeds(setDoc(path(db),data()));await assertFails(getDocs(collection(db,'owners',owner,'vault')));await assertFails(deleteDoc(path(db)));await assertFails(setDoc(doc(db,'other','doc'),data()));});

const part=(db,i=0)=>doc(db,'owners',owner,'vault','part-'+i);
const manifest=(revision,parts=1)=>({format:2,salt:'AAAAAAAAAAAAAAAAAAAAAA==',iv:'AAAAAAAAAAAAAAAA',parts,revision,updatedAt:serverTimestamp()});
const chunk=(revision,index=0,ciphertext='AAAAAAAAAAAAAAAAAAAAAA==')=>({revision,index,ciphertext});
test('atomic migration from legacy, owner reads, old client downgrade denied',async()=>{const db=account();await assertSucceeds(setDoc(path(db),data()));const b=writeBatch(db);b.set(path(db),manifest(2));b.set(part(db),chunk(2));await assertSucceeds(b.commit());await assertSucceeds(getDoc(part(db)));await assertFails(setDoc(path(db),data(3)));await assertFails(getDoc(part(account('intruder'))));await assertFails(getDoc(part(env.unauthenticatedContext().firestore())));});
test('standalone part writes and mismatched revision or index denied',async()=>{const db=account();await assertFails(setDoc(part(db),chunk(1)));for(const v of [chunk(2),chunk(1,1),{...chunk(1),plaintext:'secret'},chunk(1,0,'A'.repeat(500001))]){const b=writeBatch(db);b.set(path(db),manifest(1));b.set(part(db),v);await assertFails(b.commit());}});
test('atomic multi-part create and shrink; cannot delete referenced part',async()=>{const db=account();let b=writeBatch(db);b.set(path(db),manifest(1,2));b.set(part(db,0),chunk(1,0,'A'.repeat(500000)));b.set(part(db,1),chunk(1,1));await assertSucceeds(b.commit());await assertFails(deleteDoc(part(db,1)));b=writeBatch(db);b.set(path(db),manifest(2,1));b.set(part(db,0),chunk(2));b.delete(part(db,1));await assertSucceeds(b.commit());await assertFails(setDoc(part(db,0),chunk(2)));});
// The full-size check uses the emulator REST commit endpoint rather than the
// Node SDK's streaming gRPC writer (which can repeatedly cancel large batches).
// Unsigned mock credentials are accepted only by the local emulator.
const project='demo-life-tracker',rest='http://127.0.0.1:8186/v1/projects/'+project+'/databases/(default)/documents';
const resource=(id)=>`projects/${project}/databases/(default)/documents/owners/${owner}/vault/${id}`;
function mockToken(uid){const now=Math.floor(Date.now()/1000),encode=x=>Buffer.from(JSON.stringify(x)).toString('base64url');return `${encode({alg:'none',typ:'JWT'})}.${encode({iss:'https://securetoken.google.com/'+project,aud:project,sub:uid,user_id:uid,iat:now,exp:now+3600,auth_time:now,firebase:{sign_in_provider:'google.com',identities:{}}})}.`;}
const str=x=>({stringValue:x}),int=x=>({integerValue:String(x)});
function fullBatch(count){const writes=[{update:{name:resource('main'),fields:{format:int(2),salt:str('AAAAAAAAAAAAAAAAAAAAAA=='),iv:str('AAAAAAAAAAAAAAAA'),parts:int(count),revision:int(1)}},updateTransforms:[{fieldPath:'updatedAt',setToServerValue:'REQUEST_TIME'}]}];for(let i=0;i<count;i++)writes.push({update:{name:resource('part-'+i),fields:{index:int(i),revision:int(1),ciphertext:str('A'.repeat(500000))}}});return writes;}
async function restCommit(uid,writes){return fetch(rest+':commit',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+mockToken(uid)},body:JSON.stringify({writes}),signal:AbortSignal.timeout(30000)});}
// The local emulator may cap RPC messages at 4 MiB, below the production
// API request limit. Default to seven real full-size parts (3.5 MB).
// LIFE_FULL_VAULT_TEST=1 explicitly requests all twelve (6 MB); a failure
// remains a failure, never an automatic pass or fallback.
const fullCapacity=process.env.LIFE_FULL_VAULT_TEST==='1';
const partCount=fullCapacity?12:7;
test(`REST owner rules; ${partCount} full-size parts atomically accepted`,async()=>{
  const denied=await restCommit('intruder',fullBatch(1));
  if(denied.status!==403)throw Error('Expected HTTP 403 for intruder, received '+denied.status+': '+(await denied.text()).slice(0,400));
  const invalid=fullBatch(1);
  invalid[0].update.fields.parts=int(13);
  const invalidResponse=await restCommit(owner,invalid);
  if(invalidResponse.status!==403)throw Error('Expected HTTP 403 for invalid part count, received '+invalidResponse.status+': '+(await invalidResponse.text()).slice(0,400));
  const response=await restCommit(owner,fullBatch(partCount));
  if(!response.ok)throw Error('Vault REST commit failed: HTTP '+response.status+' '+(await response.text()).slice(0,400));
  const result=await response.json();
  if(result.writeResults?.length!==partCount+1)throw Error('Unexpected number of atomic write results.');
  const db=account();
  const snap=await getDoc(path(db));
  if(snap.data()?.parts!==partCount||snap.data()?.revision!==1)throw Error('Vault manifest missing or invalid.');
  for(let i=0;i<partCount;i++){
    const stored=await getDoc(part(db,i));
    const d=stored.data();
    if(d?.ciphertext!=='A'.repeat(500000)||d.index!==i||d.revision!==1)throw Error('Invalid stored part '+i);
  }
  if(!fullCapacity)console.log('Emulator profile: 3.5 MB tested. Full 6 MB integration test is opt-in via LIFE_FULL_VAULT_TEST=1.');
});
