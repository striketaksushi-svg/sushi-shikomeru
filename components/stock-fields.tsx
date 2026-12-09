'use client';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { type Kitchen, portionUnit, uid } from '../lib/kitchen';
type Item = Kitchen['items'][number];
type Stock = Kitchen['stocks'][number];
export function StockFields({s, stock, date, kind, onKind, draftItems, onDraftItems}: {
  s:Kitchen; stock?:Stock; date:string; kind:Stock['kind']; onKind:(kind:Stock['kind'])=>void;
  draftItems:Item[]; onDraftItems:(items:Item[])=>void;
}) {
  const [selected,setSelected] = useState(stock?.itemId || '');
  const [quantity,setQuantity] = useState(stock ? String(stock.qty) : '');
  const [newOpen,setNewOpen] = useState(false), [name,setName] = useState(''), [category,setCategory] = useState<Item['category']>('魚');
  const [unit,setUnit] = useState('貫'), [daily,setDaily] = useState(''), [error,setError] = useState('');
  const all = [...s.items,...draftItems];
  const item = kind === 'ingredient' ? all.find(x => x.id === selected) : undefined;
  const dish = kind === 'dish' ? s.dishes.find(x => x.id === selected) : undefined;
  const selectedUnit = item?.unit || (dish ? portionUnit(dish) : '');
  const field = (title:string,element:React.ReactNode) => <label className="field"><span>{title}</span>{element}</label>;
  const choose = (value:string) => {setSelected(value); setQuantity('');};
  function addItem() {
    if (!name.trim() || !unit.trim()) {setError('食材名と単位を入力してください'); return;}
    if (all.some(x => x.name === name.trim())) {setError('同じ食材名が登録済みです。上の一覧から選んでください'); return;}
    if (!Number.isFinite(Number(daily)) || Number(daily) < 0 || Number(daily) > 100000) {setError('1日の使用量は0〜100000で入力してください'); return;}
    if (all.length >= 500) {setError('食材は500品目まで登録できます'); return;}
    const next:Item = {id:uid(),name:name.trim(),category,unit:unit.trim(),daily:Number(daily),supplier:''};
    onDraftItems([...draftItems,next]); choose(next.id); setNewOpen(false); setError(''); setName('');
  }
  return <div className="stock-fields">
    {!stock && <fieldset className="stock-kind-choice"><legend>何を追加しますか？</legend>{([{id:'ingredient',title:'食材',detail:'魚・調味料・野菜など'}, {id:'dish',title:'仕込み済み',detail:'出来上がった料理'}] as const).map(x => <label key={x.id} className={kind === x.id ? 'active' : ''}><input type="radio" name="stockKindChoice" value={x.id} checked={kind === x.id} onChange={() => {onKind(x.id); choose(''); setNewOpen(false);}}/><span><strong>{x.title}</strong><small>{x.detail}</small></span></label>)}</fieldset>}
    {stock ? <div className="stock-edit-summary"><span>{kind === 'ingredient' ? '食材の在庫' : '仕込み済みの在庫'}</span><h3>{item?.name || dish?.name}</h3><p>登録中：{stock.qty}{selectedUnit} · {stock.end.replaceAll('-','/')}まで</p><input type="hidden" name="itemId" value={selected}/></div> : field(kind === 'ingredient' ? '食材・調味料を選ぶ' : '仕込み済みの料理を選ぶ',<select name="itemId" value={selected} required onChange={e => choose(e.target.value)}><option value="">選択してください</option>{(kind === 'ingredient' ? all : s.dishes).map(x => <option key={x.id} value={x.id}>{x.name}（{'unit' in x ? x.unit : portionUnit(x)}）</option>)}</select>)}
    {!stock && kind === 'ingredient' && <button type="button" className="text-btn stock-new-item" aria-expanded={newOpen} onClick={() => setNewOpen(!newOpen)}><Plus size={16}/>一覧にない食材を登録</button>}
    {newOpen && <div className="new-ingredient"><p>食材の名前と、在庫を数える単位を決めます。</p><div className="form-grid">{field('新しい食材名',<input value={name} maxLength={100} placeholder="例：わさび" onChange={e => setName(e.target.value)}/>)}{field('分類',<select value={category} onChange={e => {setCategory(e.target.value as Item['category']); setUnit(e.target.value === '魚' ? '貫' : e.target.value === '調味料' ? 'ml' : 'g');}}>{['魚','調味料','野菜・その他'].map(x => <option key={x}>{x}</option>)}</select>)}</div><div className="form-grid">{field('管理単位',<input value={unit} maxLength={100} placeholder="貫・ml・g・個" onChange={e => setUnit(e.target.value)}/>)}{field('通常の1日使用量（任意）',<input type="number" value={daily} min="0" max="100000" step="0.01" onChange={e => setDaily(e.target.value)}/>)}</div>{error && <p role="alert" className="ingredient-error">{error}</p>}<button type="button" className="btn" onClick={addItem}>この食材を選ぶ</button><p className="hint">在庫を保存すると、食材の基本情報も一緒に保存されます。</p></div>}
    {!stock && kind === 'dish' && !s.dishes.length && <p className="hint">初期登録で料理を登録すると、ここで選べるようになります。</p>}
    {field(`いま残っている量${selectedUnit ? `（${selectedUnit}）` : ''}`,<input name="qty" type="number" min="0" max="100000" step="0.01" required value={quantity} placeholder="数量を入力" onChange={e => setQuantity(e.target.value)}/>)}
    <p className="hint stock-quantity-help">{stock ? '使った量ではなく、いま残っている合計量を入力してください。' : item?.category === '魚' && selectedUnit === '貫' ? '例：2尾から24貫ずつ取れるなら「48」と入力します。' : dish ? `仕込みを終えた量を${selectedUnit}で入力します。` : selectedUnit ? `${selectedUnit}で入力します。入荷ごと・期限ごとに分けて追加できます。` : '品目を選ぶと、入力する単位が表示されます。'}</p>
    <div className="form-grid">{field(kind === 'ingredient' ? '使い始められる日' : '提供できる開始日',<input name="start" type="date" required defaultValue={stock?.start || date}/>)}{field(kind === 'ingredient' ? '使える最終日' : '提供できる最終日',<input name="end" type="date" required defaultValue={stock?.end || date}/>)}</div>
    <p className="hint">最終日を含めて計算します。期限を過ぎると計算から外れ、在庫一覧で赤く表示されます。</p>
    {field('メモ（任意）',<textarea name="note" maxLength={200} rows={2} defaultValue={stock?.note} placeholder="例：朝の入荷分・冷蔵庫の上段"/>)}
  </div>;
}
