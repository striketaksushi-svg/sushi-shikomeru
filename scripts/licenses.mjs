import fs from 'node:fs';
const lock=JSON.parse(fs.readFileSync(new URL('../package-lock.json',import.meta.url),'utf8'));
const rows=Object.entries(lock.packages).filter(([p])=>p).map(([p,x])=>({path:p,name:x.name||p.split('node_modules/').at(-1),version:x.version,license:x.license||'UNKNOWN',dev:!!x.dev,optional:!!x.optional})).sort((a,b)=>a.name.localeCompare(b.name)||a.version.localeCompare(b.version));
fs.writeFileSync(new URL('../docs/dependency-licenses.json',import.meta.url),JSON.stringify({lockfileVersion:lock.lockfileVersion,packages:rows},null,2)+'\n');
const unknown=rows.filter(x=>x.license==='UNKNOWN');
console.log(`${rows.length} locked dependency entries; ${unknown.length} missing license metadata.`);
if(unknown.length)console.log(unknown.map(x=>`${x.name}@${x.version}`).join('\n'));
