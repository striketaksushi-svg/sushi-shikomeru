import { z } from 'zod';
const id = z.string().min(1).max(100), name = z.string().trim().min(1).max(100);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(v => !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0,10) === v);
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const qty = z.number().min(0).max(100000), positive = z.number().min(0.01).max(100000);
export const dishCategories = ['寿司一貫','一品料理','お造り','デザート','お椀','前菜'] as const;
const dishCategory = z.preprocess(value => ({'寿司':'寿司一貫','一品':'一品料理','止め椀':'お椀'}[String(value)] || value), z.enum(dishCategories));
export const stateSchema = z.object({
  sample: z.boolean(),
  setupCompleted: z.boolean().default(false),
  settings: z.object({ shop: name, start: time, end: time }).refine(s=>s.end>s.start,'仕込み終了は開始より後にしてください'),
  staff: z.array(z.object({id,name,role:z.string().max(40),active:z.boolean()})).max(100),
  items: z.array(z.object({id,name,category:z.enum(['魚','調味料','野菜・その他']),unit:name,daily:qty,supplier:z.string().max(100)})).max(500),
  dishes: z.array(z.object({id,name,category:dishCategory,start:date,end:date,batch:positive,
    recipe:z.array(z.object({itemId:id,qty:positive})).max(30),
    steps:z.array(z.object({id,name,minutes:z.number().int().min(1).max(480),crew:z.number().int().min(1).max(100)})).max(30)
  }).refine(s=>s.end>=s.start)).max(300),
  courses:z.array(z.object({id,name,dishIds:z.array(id).max(100)})).max(50),
  bookings:z.record(date,z.array(z.object({courseId:id,covers:z.number().int().min(0).max(2000)})).max(50)),
  stocks:z.array(z.object({id,kind:z.enum(['ingredient','dish']),itemId:id,qty,start:date,end:date,note:z.string().max(200)}).refine(s=>s.end>=s.start)).max(2000),
  schedules:z.record(date,z.array(z.object({id,time,end:z.union([time,z.literal('')]),title:name,note:z.string().max(300)})).max(100)),
  plans:z.record(date,z.object({signature:z.string().max(30000),tasks:z.array(z.object({id,dishId:id,name,qty:positive,minutes:z.number().int().min(1),crew:z.number().int().min(1),staffIds:z.array(id),start:z.number(),end:z.number(),done:z.boolean()})).max(1000)})),
  orders:z.array(z.object({id,itemId:id,qty:positive,date,status:z.enum(['未発注','発注済','入荷済']),supplier:z.string().max(100),note:z.string().max(300)})).max(2000),
});
export type Kitchen = z.infer<typeof stateSchema>;
export type Dish=Kitchen['dishes'][number];
export type Task=Kitchen['plans'][string]['tasks'][number];
export const portionUnit=(dish?:Pick<Dish,'category'>)=>dish?.category==='寿司一貫'?'貫':'人前';
export const uid=()=>crypto.randomUUID();
export function today(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo'}).format(new Date());}
export function addDays(d:string,n:number){const a=new Date(d+'T12:00:00+09:00');a.setUTCDate(a.getUTCDate()+n);return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo'}).format(a);}
export const minute=(t:string)=>Number(t.split(':')[0])*60+Number(t.split(':')[1]);
export const clock=(m:number)=>`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
export const inDate=(x:{start:string,end:string},d:string)=>x.start<=d&&x.end>=d;
export const n=(v:number)=>Math.round(v*100)/100;
export function formatDate(d:string,short=false){return new Intl.DateTimeFormat('ja-JP',{timeZone:'Asia/Tokyo',month:'long',day:'numeric',...(!short?{weekday:'long'}:{})}).format(new Date(d+'T12:00:00+09:00'));}
export function weekStart(d:string){const day=new Date(d+'T12:00:00+09:00').getUTCDay();return addDays(d,-((day+6)%7));}
export function makeSeed():Kitchen {
 const d=today(), before=addDays(d,-1), end=addDays(d,6), start=weekStart(d);
 const dishes:Dish[]=[
  {id:'dish1',name:'季節野菜のお浸し',category:'前菜',start,end,batch:24,recipe:[{itemId:'veg',qty:30},{itemId:'dashi',qty:20}],steps:[{id:'s1',name:'季節野菜のお浸し',minutes:20,crew:1}]},
  {id:'dish2',name:'ケラ玉',category:'一品料理',start,end,batch:24,recipe:[{itemId:'egg',qty:0.5},{itemId:'dashi',qty:10}],steps:[{id:'s2',name:'ケラ玉作成',minutes:50,crew:2}]},
  {id:'dish3',name:'カレイの昆布〆',category:'寿司一貫',start,end,batch:24,recipe:[{itemId:'karei',qty:1}],steps:[{id:'s3',name:'カレイ洗い留め',minutes:25,crew:2},{id:'s4',name:'カレイ昆布〆',minutes:30,crew:2}]},
  {id:'dish4',name:'鯵',category:'寿司一貫',start,end,batch:24,recipe:[{itemId:'aji',qty:1}],steps:[{id:'s5',name:'鯵三枚おろし',minutes:35,crew:2}]},
  {id:'dish5',name:'煮穴子',category:'寿司一貫',start,end,batch:24,recipe:[{itemId:'anago',qty:1},{itemId:'soy',qty:5}],steps:[{id:'s6',name:'穴子白煮',minutes:75,crew:2}]},
  {id:'dish6',name:'小肌',category:'寿司一貫',start,end,batch:24,recipe:[{itemId:'kohada',qty:1},{itemId:'vinegar',qty:5}],steps:[{id:'s7',name:'小肌酢〆',minutes:40,crew:2}]},
  {id:'dish7',name:'あら汁',category:'お椀',start,end,batch:24,recipe:[{itemId:'dashi',qty:150}],steps:[{id:'s8',name:'あら汁の出汁取り',minutes:30,crew:1}]},
 ];
 const s:Kitchen={sample:true,setupCompleted:false,settings:{shop:'寿司仕込めるくん',start:'09:15',end:'11:15'},
 staff:Array.from({length:14},(_,i)=>({id:'staff'+(i+1),name:['佐藤','鈴木','高橋','田中','伊藤','渡辺','山本','中村','小林','加藤','吉田','山田','佐々木','松本'][i],role:i<4?'板場':i<10?'仕込み':'サポート',active:true})),
 items:[{id:'karei',name:'カレイ',category:'魚',unit:'貫',daily:0,supplier:'サンプル鮮魚店'},{id:'aji',name:'鯵',category:'魚',unit:'貫',daily:0,supplier:'サンプル鮮魚店'},{id:'anago',name:'穴子',category:'魚',unit:'貫',daily:0,supplier:'サンプル鮮魚店'},{id:'kohada',name:'小肌',category:'魚',unit:'貫',daily:0,supplier:'サンプル鮮魚店'},
 {id:'soy',name:'醤油',category:'調味料',unit:'ml',daily:100,supplier:'サンプル調味料店'},{id:'vinegar',name:'米酢',category:'調味料',unit:'ml',daily:120,supplier:'サンプル調味料店'},{id:'dashi',name:'出汁',category:'調味料',unit:'ml',daily:4000,supplier:'サンプル調味料店'},{id:'veg',name:'季節野菜',category:'野菜・その他',unit:'g',daily:0,supplier:'サンプル青果店'},{id:'egg',name:'卵',category:'野菜・その他',unit:'個',daily:0,supplier:'サンプル青果店'}],
 dishes,courses:[{id:'course1',name:'季節のおまかせ',dishIds:dishes.map(x=>x.id)}],
 bookings:Object.fromEntries(Array.from({length:7},(_,i)=>[addDays(start,i),[{courseId:'course1',covers:[24,24,20,24,30,36,28][i]}]])),
 stocks:[
 {id:'lot1',kind:'ingredient',itemId:'karei',qty:48,start,end:addDays(d,2),note:'2尾・1尾あたり24貫換算'},
 {id:'lot2',kind:'ingredient',itemId:'aji',qty:36,start,end:addDays(d,1),note:'12尾・1尾あたり3貫換算'},
 {id:'lot3',kind:'ingredient',itemId:'anago',qty:30,start,end:addDays(d,2),note:''},
 {id:'lot4',kind:'ingredient',itemId:'kohada',qty:18,start,end:d,note:'本日中に使用'},
 {id:'lot5',kind:'ingredient',itemId:'soy',qty:1400,start,end:addDays(d,25),note:''},
 {id:'lot6',kind:'ingredient',itemId:'vinegar',qty:240,start,end:addDays(d,20),note:''},
 {id:'lot7',kind:'ingredient',itemId:'dashi',qty:8000,start,end:addDays(d,1),note:''},
 {id:'lot8',kind:'ingredient',itemId:'veg',qty:1500,start,end:addDays(d,2),note:''},
 {id:'lot9',kind:'ingredient',itemId:'egg',qty:30,start,end:addDays(d,5),note:''},
 {id:'lot10',kind:'ingredient',itemId:'aji',qty:12,start:addDays(d,-3),end:before,note:'提供期間を確認してください'},
 ],schedules:{},plans:{},orders:[]};return s;
}
export function defaultSchedule(){return [{time:'08:30',title:'準備'},{time:'09:00',title:'朝礼'},{time:'11:30',title:'お昼'},{time:'12:30',title:'掃除'},{time:'12:45',title:'着席'},{time:'13:00',title:'提供開始'},{time:'14:30',title:'掃除'},{time:'15:00',title:'MTG'},{time:'15:30',title:'終礼'}].map((s,i)=>({...s,id:'event'+i,end:'',note:''}));}
export function demand(s:Kitchen,d:string){
 const counts=new Map<string,number>();let covers=0;
 for(const b of s.bookings[d]||[]){covers+=b.covers;for(const dishId of s.courses.find(c=>c.id===b.courseId)?.dishIds||[])counts.set(dishId,(counts.get(dishId)||0)+b.covers);}
 const dishes=s.dishes.filter(x=>counts.has(x.id)&&inDate(x,d)).map(dish=>{const need=counts.get(dish.id)||0;const ready=s.stocks.filter(l=>l.kind==='dish'&&l.itemId===dish.id&&inDate(l,d)).reduce((a,l)=>a+l.qty,0);return {dish,need,ready,prep:Math.max(0,need-ready)};});
 const excluded=s.dishes.filter(x=>counts.has(x.id)&&!inDate(x,d));
 const materials=s.items.map(item=>{const need=n(dishes.reduce((a,x)=>a+x.prep*(x.dish.recipe.find(r=>r.itemId===item.id)?.qty||0),0));const available=n(s.stocks.filter(l=>l.kind==='ingredient'&&l.itemId===item.id&&inDate(l,d)).reduce((a,l)=>a+l.qty,0));return {item,need,available,shortage:n(Math.max(0,need-available))};}).filter(x=>x.need>0);
 return {covers,dishes,excluded,materials};
}
export function signature(s:Kitchen,d:string){const a=demand(s,d);return JSON.stringify([s.settings,s.staff.filter(x=>x.active).map(x=>x.id),a.dishes.map(x=>[x.dish.id,x.prep,x.dish.batch,x.dish.steps])]);}
export function generatePlan(s:Kitchen,d:string){
 const begin=minute(s.settings.start),staff=s.staff.filter(x=>x.active),availability=new Map(staff.map(x=>[x.id,begin]));const tasks:Task[]=[];
 const dishes=demand(s,d).dishes.filter(x=>x.prep>0).sort((a,b)=>b.dish.steps.reduce((v,x)=>v+x.minutes,0)-a.dish.steps.reduce((v,x)=>v+x.minutes,0));
 for(const x of dishes){let after=begin;for(const step of x.dish.steps){const minutes=step.minutes*Math.ceil(x.prep/x.dish.batch);const chosen=[...availability.entries()].sort((a,b)=>a[1]-b[1]).slice(0,step.crew);const enough=chosen.length===step.crew;const start=enough?Math.max(after,...chosen.map(x=>x[1])):after;const end=start+minutes;const staffIds=enough?chosen.map(x=>x[0]):[];staffIds.forEach(id=>availability.set(id,end));tasks.push({id:`${x.dish.id}-${step.id}-${x.prep}`,dishId:x.dish.id,name:step.name,qty:x.prep,minutes,crew:step.crew,staffIds,start,end,done:false});after=end;}}
 return {signature:signature(s,d),tasks:tasks.sort((a,b)=>a.start-b.start)};
}
export function planFor(s:Kitchen,d:string){return s.plans[d]||generatePlan(s,d);}
export function planIssues(s:Kitchen,tasks:Task[]){const out:string[]=[];for(const t of tasks){if(t.staffIds.length<t.crew)out.push(`${t.name}：担当が${t.crew-t.staffIds.length}名不足`);if(t.start<minute(s.settings.start)||t.end>minute(s.settings.end))out.push(`${t.name}：仕込み時間外`);for(const other of tasks){if(other.id<=t.id)continue;if(t.start<other.end&&other.start<t.end&&t.staffIds.some(id=>other.staffIds.includes(id)))out.push(`${t.name} / ${other.name}：担当時間が重複`);}}
 for(const dish of s.dishes){const ordered=dish.steps.map(step=>tasks.find(t=>t.dishId===dish.id&&t.id.startsWith(`${dish.id}-${step.id}-`))).filter(Boolean) as Task[];for(let i=1;i<ordered.length;i++)if(ordered[i].start<ordered[i-1].end)out.push(`${ordered[i].name}：前の工程が未終了`);}
 return [...new Set(out)];}
export function weeklyShortages(s:Kitchen,start:string){
 const lots=s.stocks.map(x=>({...x})).sort((a,b)=>a.end.localeCompare(b.end));const shortages=new Map<string,{item:Kitchen['items'][number],qty:number,first:string}>();
 const consume=(kind:string,id:string,d:string,need:number)=>{for(const l of lots){if(l.kind!==kind||l.itemId!==id||!inDate(l,d))continue;const take=Math.min(need,l.qty);l.qty-=take;need-=take;if(need<=0)break;}return n(need);};
 for(let i=0;i<7;i++){const d=addDays(start,i);for(const x of demand(s,d).dishes){const prep=consume('dish',x.dish.id,d,x.need);for(const r of x.dish.recipe){const missing=consume('ingredient',r.itemId,d,prep*r.qty);if(missing>0){const item=s.items.find(x=>x.id===r.itemId);if(item){const existing=shortages.get(item.id);shortages.set(item.id,{item,qty:n((existing?.qty||0)+missing),first:existing?.first||d});}}}}}
 return [...shortages.values()];
}
