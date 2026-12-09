import fs from 'node:fs';
import path from 'node:path';
const root=new URL('../',import.meta.url);
const ignored=new Set(['node_modules','.git','dist','.wrangler','.next','.vinext','work','coverage','.local','.cloudflare']);
const problems=[];
const forbidden=[/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,/\bgh[pousr]_[A-Za-z0-9]{20,}\b/,/\bgithub_pat_[A-Za-z0-9_]{25,}\b/,/\bAKIA[A-Z0-9]{16}\b/,/\bappgprj_[a-f0-9]{20,}\b/,/\/Users\/[A-Za-z0-9._-]+\//];
function walk(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
 const p=path.join(dir,entry.name),rel=path.relative(new URL(root).pathname,p);
 if(ignored.has(entry.name))continue;
 if(entry.isSymbolicLink()){problems.push(`${rel}: symlink must not be published`);continue;}
 if(entry.isDirectory()){walk(p);continue;}
 if(/(?:^|\/)(?:\.env(?:\..*)?|\.dev\.vars(?:\..*)?|wrangler\.production\.jsonc)$/.test(rel)&&!rel.endsWith('.example'))problems.push(`${rel}: private configuration`);
 if(/\.(sqlite(?:-wal|-shm)?|db|pem|key)$/.test(rel))problems.push(`${rel}: runtime data or key`);
 if(/\.(png|jpg|mp4|zip)$/.test(rel))continue;
 const text=fs.readFileSync(p,'utf8');
 for(const pattern of forbidden)if(pattern.test(text))problems.push(`${rel}: matched ${pattern.source}`);
}}
walk(new URL(root).pathname);
for(const f of ['LICENSE','DISCLAIMER.md','README.md','SECURITY.md','CONTRIBUTING.md','THIRD_PARTY_NOTICES.md','package-lock.json','docs/DEPLOYMENT.md','docs/RELEASE_CHECKLIST.md'])if(!fs.existsSync(new URL(f,root)))problems.push(`Missing ${f}`);
const config=JSON.parse(fs.readFileSync(new URL('wrangler.jsonc',root),'utf8'));
if(config.workers_dev!==false||config.preview_urls!==false)problems.push('Only the configured public domain should be enabled');
if(problems.length){console.error(problems.join('\n'));process.exit(1);}
console.log('PASS: release file checks (pattern scan, not a complete secret/security audit)');
