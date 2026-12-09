'use client';
import { useRef, useState } from 'react';
import { Plus, Users, Pencil, CheckCircle2 } from 'lucide-react';
import { Kitchen, uid } from '../lib/kitchen';
type Props={s:Kitchen,saving:boolean,onEdit:(modal:{kind:string,id?:string})=>void,change:(fn:(s:Kitchen)=>void,msg?:string)=>Promise<boolean>,embedded?:boolean};
export function StaffRegistry({s,saving,onEdit,change,embedded=false}:Props){
 const [name,setName]=useState(''),[role,setRole]=useState(''),[active,setActive]=useState(true),[error,setError]=useState(''),[saved,setSaved]=useState('');
 const nameInput=useRef<HTMLInputElement>(null),submitting=useRef(false);
 const participating=s.staff.filter(p=>p.active).length;
 async function add(e:React.FormEvent){
  e.preventDefault();if(submitting.current||saving)return;
  const clean=name.trim();if(!clean){setError('担当者の名前を入力してください');nameInput.current?.focus();return;}
  if(s.staff.length>=100){setError('登録できる担当者は100名までです');return;}
  submitting.current=true;setError('');setSaved('');
  try{const ok=await change(next=>{next.staff.push({id:uid(),name:clean,role:role.trim(),active});},`${clean}さんを登録しました`);
   if(ok){setName('');setRole('');setActive(true);setSaved(`${clean}さんを登録しました。下の一覧で確認できます。`);nameInput.current?.focus();}
   else setError('保存できませんでした。入力内容を残しています。もう一度登録してください。');
  }catch{setError('登録できませんでした。もう一度お試しください。');}finally{submitting.current=false;}
 }
 async function toggle(id:string,active:boolean){setError('');try{const ok=await change(next=>{const p=next.staff.find(x=>x.id===id);if(p)p.active=active;},active?'仕込みに参加する設定にしました':'仕込みを休みにしました');if(!ok)setError('参加状態を保存できませんでした。もう一度操作してください。');}catch{setError('参加状態を保存できませんでした。');}}
 return <div className={'staff-registry '+(embedded?'embedded':'')}>
  <form className="panel staff-add-form" onSubmit={add} aria-label="仕込み担当者を登録">
   <div className="staff-form-heading"><span className="staff-heading-icon"><Users size={23}/></span><div><h2>仕込み担当者を登録</h2><p>名前を入力して「担当者を登録」を押してください。</p></div></div>
   <div className="staff-add-fields"><label className="field"><span>担当者の名前 <em>必須</em></span><input ref={nameInput} aria-label="担当者の名前" value={name} onChange={e=>setName(e.target.value)} required maxLength={100} placeholder="例：山田 太郎" disabled={saving}/></label><label className="field"><span>役割・得意な作業 <small>任意</small></span><input aria-label="役割・得意な作業" value={role} onChange={e=>setRole(e.target.value)} maxLength={40} placeholder="例：魚をおろす・お椀・補助" disabled={saving}/></label><button type="submit" className="btn primary" disabled={saving||s.staff.length>=100}><Plus size={17}/>{saving?'保存中…':'担当者を登録'}</button></div>
   <label className="checkbox-label staff-participation"><input type="checkbox" checked={active} onChange={e=>setActive(e.target.checked)} disabled={saving}/>この担当者を仕込みに参加させる</label>
   <p className="staff-field-help">名前だけでも登録できます。参加する人が、仕込み計画の自動割当の対象になります。</p>
   {saved&&<p className="staff-success" role="status"><CheckCircle2 size={17}/>{saved}</p>}
  </form>
  {error&&<div className="notice danger" role="alert">{error}</div>}
  <section className="panel staff-directory"><div className="staff-list-heading"><h2>登録済みの担当者 <span className="count">{s.staff.length}名</span></h2><span>参加 <strong>{participating}</strong>名 ／ 休み <strong>{s.staff.length-participating}</strong>名</span></div>
   {s.sample&&<p className="staff-sample-note">サンプルの担当者が含まれています。「編集」でお店の担当者名に変更できます。</p>}
   <div className="staff-directory-head" aria-hidden="true"><span>名前・役割</span><span>仕込みへの参加</span><span>編集</span></div>
   {s.staff.map((p,i)=><div className={'staff-directory-row '+(!p.active?'inactive':'')} key={p.id}><div className="staff-person"><span className={'avatar color'+i%4}>{p.name.slice(0,1)}</span><div><strong>{p.name}</strong><small>{p.role||'役割は未登録'}</small></div></div><button type="button" className={'staff-attendance '+(p.active?'active':'')} role="switch" aria-checked={p.active} aria-label={`${p.name}さんの仕込みへの参加`} onClick={()=>toggle(p.id,!p.active)} disabled={saving}><span className="staff-switch-track"><i/></span><span>{p.active?'参加':'休み'}</span></button><button type="button" className="btn small staff-edit" aria-label={`${p.name}さんを編集`} onClick={()=>onEdit({kind:'staff',id:p.id})} disabled={saving}><Pencil size={15}/><span>編集</span></button></div>)}
   {!s.staff.length&&<div className="setup-empty"><Users size={28}/><h3>担当者はまだ登録されていません</h3><p>上の入力欄から、最初の担当者を登録してください。</p></div>}
   <p className="staff-directory-note">参加・休みの設定は、すべての日の計画に共通です。変更後は「今日の仕込み」で計画を再作成してください。役割はメモとして保存されます。</p>
  </section>
 </div>;
}
