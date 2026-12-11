import {writeFileSync} from 'node:fs';
import {sampleProfile} from '../src/sample.js';
import {newSalt,derive,seal} from '../src/crypto.js';
import {backupFile} from '../src/model.js';
const password='life-tracker-demo-2026';
const salt=newSalt();const envelope=await seal(sampleProfile(),await derive(password,salt),salt);
const path=process.argv[2]??'life-tracker-voorbeeld.json';
writeFileSync(path,JSON.stringify(backupFile(envelope),null,2),{flag:'wx',mode:0o600});
console.log('Fictieve back-up: '+path+'\nWachtzin: '+password+'\nImporteer uitsluitend in een aparte lokale demokluis. Nooit in je persoonlijke cloudkluis.');
