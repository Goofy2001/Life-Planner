import {configure} from './configure.mjs';
import {spawnSync} from 'node:child_process';
const npm=process.platform==='win32'?'npm.cmd':'npm';
const run=(args)=>{const r=spawnSync(npm,args,{stdio:'inherit',shell:process.platform==='win32'});if(r.status!==0)throw Error('Commando mislukt: npm '+args.join(' '));};
try{const e=configure();run(['test']);run(['run','test:rules']);run(['run','build']);run(['exec','--','firebase','deploy','--only','firestore:rules,hosting','--project',e.VITE_FIREBASE_PROJECT_ID]);}catch(e){console.error(e.message);process.exitCode=1;}
