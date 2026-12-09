import { portionUnit, Kitchen, Task, clock, defaultSchedule, formatDate, minute, demand, planIssues, signature } from './kitchen';
export async function makePlanImages(s:Kitchen,date:string,tasks:Task[]){
 await document.fonts.ready;
 type Row={main:string,sub?:string,type:'event'|'prep'|'task'|'warning'};
 const rows:Row[]=[];
 const plan=s.plans[date];
 const issues=planIssues(s,tasks);
 if(plan&&plan.signature!==signature(s,date))issues.unshift('献立・人数が更新されています。計画の再作成が必要です。');
 if(demand(s,date).materials.some(m=>m.shortage>0))issues.unshift('不足食材あり。仕込み前に発注・入荷を確認してください。');
 issues.forEach(main=>rows.push({main,type:'warning'}));
 const schedule=[...(s.schedules[date]||defaultSchedule()).map(e=>({...e,prep:false})),{id:'prep',time:s.settings.start,end:s.settings.end,title:'仕込み',note:'',prep:true}].sort((a,b)=>minute(a.time)-minute(b.time));
 for(const event of schedule){rows.push({main:`${event.time}${event.end?'–'+event.end:''}  ${event.title}`,sub:event.note,type:event.prep?'prep':'event'});if(event.prep)for(const task of tasks){rows.push({main:`${task.done?'✓ ':''}${task.name} · ${task.qty}${portionUnit(s.dishes.find(d=>d.id===task.dishId))}`,sub:`${clock(task.start)}–${clock(task.end)}  ${task.staffIds.map(id=>s.staff.find(x=>x.id===id)?.name||'不明').join('・')||'担当未設定'}`,type:'task'});}}
 const pages:Row[][]=[[]];let h=0;for(const row of rows){const height=row.sub?98:row.type==='warning'?76:64;if(h+height>1510){pages.push([]);h=0;}pages[pages.length-1].push(row);h+=height;}
 const files:File[]=[];
 const textFit=(ctx:CanvasRenderingContext2D,text:string,x:number,y:number,max:number,size:number,color:string)=>{ctx.fillStyle=color;let f=size;ctx.font=`600 ${f}px "Hiragino Sans", "Yu Gothic", sans-serif`;while(ctx.measureText(text).width>max&&f>21){f--;ctx.font=`600 ${f}px "Hiragino Sans", "Yu Gothic", sans-serif`;}ctx.fillText(text,x,y,max);};
 for(let p=0;p<pages.length;p++){const c=document.createElement('canvas');c.width=1080;c.height=1920;const ctx=c.getContext('2d')!;ctx.fillStyle='#f5f7f5';ctx.fillRect(0,0,1080,1920);ctx.fillStyle='#214e40';ctx.fillRect(0,0,1080,250);textFit(ctx,s.settings.shop,64,76,950,32,'#d4e5db');textFit(ctx,formatDate(date)+' の段取り',64,150,950,52,'#ffffff');textFit(ctx,`${demand(s,date).covers}名様 / 担当 ${s.staff.filter(x=>x.active).length}名 / 仕込み ${s.settings.start}–${s.settings.end}`,64,207,950,27,'#d4e5db');let y=285;
 for(const row of pages[p]){const h=row.sub?98:row.type==='warning'?76:64;ctx.fillStyle=row.type==='prep'?'#dcebe2':row.type==='warning'?'#fff0df':'#fff';ctx.fillRect(48,y,984,h-6);textFit(ctx,row.main,row.type==='task'?95:72,y+41,row.type==='task'?870:930,row.type==='task'?32:34,row.type==='warning'?'#985a23':'#263d34');if(row.sub)textFit(ctx,row.sub,row.type==='task'?95:72,y+80,900,26,'#66746d');y+=h;}
 ctx.fillStyle='#b9c9c0';ctx.fillRect(64,1820,952,1);textFit(ctx,`寿司仕込めるくん · ${date} · ${p+1}/${pages.length}`,64,1870,952,25,'#718078');const blob=await new Promise<Blob>((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(new Error('画像を生成できません')),'image/png'));files.push(new File([blob],`仕込み計画_${date}_${p+1}.png`,{type:'image/png'}));}
 return files;
}
