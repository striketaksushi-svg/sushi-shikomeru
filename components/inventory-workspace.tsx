'use client';
import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock3, Fish, PackageCheck, Pencil, Plus, Search, Trash2, Utensils } from 'lucide-react';
import { type Kitchen, inDate, n, portionUnit } from '../lib/kitchen';

type Stock = Kitchen['stocks'][number];
type Status = 'all' | 'usable' | 'ending' | 'expired' | 'future' | 'empty';
export function InventoryWorkspace({ s, date, onEdit }: {
  s: Kitchen; date: string; onEdit: (modal: {kind: string; id?: string; data?: any}) => void;
}) {
  const [kind, setKind] = useState<Stock['kind']>('ingredient');
  const [category, setCategory] = useState('すべて');
  const [status, setStatus] = useState<Status>('all');
  const [search, setSearch] = useState('');
  const dateText = date.replaceAll('-', '/');
  const kindStocks = s.stocks.filter(x => x.kind === kind);
  const matchesStatus = (x: Stock, selected: Status) => selected === 'all'
    || selected === 'usable' && inDate(x, date) && x.qty > 0
    || selected === 'ending' && x.end === date && x.qty > 0
    || selected === 'expired' && x.end < date
    || selected === 'future' && x.start > date
    || selected === 'empty' && x.qty === 0;
  const rows = kindStocks.filter(x => {
    const item = kind === 'ingredient' ? s.items.find(i => i.id === x.itemId) : s.dishes.find(d => d.id === x.itemId);
    return matchesStatus(x, status) && (category === 'すべて' || item?.category === category)
      && `${item?.name || ''} ${x.note}`.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase());
  }).sort((a, b) => a.end.localeCompare(b.end) || a.start.localeCompare(b.start));
  const summary = [
    {id:'usable', label:'期限内の在庫', icon:CheckCircle2, tone:'green'},
    {id:'ending', label:`${date.slice(5).replace('-', '/')}まで`, icon:Clock3, tone:'orange'},
    {id:'expired', label:'期限切れ', icon:AlertTriangle, tone:'red'},
  ] as const;
  const addStock = () => onEdit({kind:'stock', data:{stockKind:kind}});
  const reset = () => {setStatus('all'); setCategory('すべて'); setSearch('');};
  return <div className="inventory-workspace">
    <div className="inventory-kinds" aria-label="在庫の種類">
      {([{id:'ingredient',title:'食材の在庫',detail:'魚・調味料・野菜など',icon:Fish}, {id:'dish',title:'仕込み済みの在庫',detail:'仕込みを終えた料理',icon:Utensils}] as const).map(tab => <button key={tab.id} aria-pressed={kind === tab.id} className={kind === tab.id ? 'active' : ''} onClick={() => {setKind(tab.id); reset();}}><tab.icon size={23}/><span><strong>{tab.title}</strong><small>{tab.detail}</small></span></button>)}
    </div>
    <section className="inventory-main panel" aria-label={kind === 'ingredient' ? '食材の在庫一覧' : '仕込み済みの在庫一覧'}>
      <div className="inventory-heading"><div><h2>{kind === 'ingredient' ? 'いま残っている食材' : '仕込みを終えた料理'}</h2><p>{kind === 'ingredient' ? '入荷したら追加。使ったら、残っている数量に変更します。' : '出来上がった量を追加。提供したら、残っている数量に変更します。'}</p></div><button className="btn primary" onClick={addStock}><Plus size={18}/>{kind === 'ingredient' ? '食材の在庫を追加' : '仕込み済みを追加'}</button></div>
      <div className="inventory-summary">{summary.map(x => <button key={x.id} className={`${x.tone} ${status === x.id ? 'active' : ''}`} aria-pressed={status === x.id} onClick={() => {setStatus(status === x.id ? 'all' : x.id); setCategory('すべて'); setSearch('');}}><span><x.icon size={17}/>{x.label}</span><strong>{kindStocks.filter(l => matchesStatus(l,x.id)).length}<small>件</small></strong></button>)}</div>
      <p className="inventory-date-note">期限の判定日：{dateText} · 件数は入荷・仕込みごとの登録数です。</p>
      <div className="inventory-controls"><label className="inventory-search"><Search size={18}/><input aria-label="在庫を検索" placeholder="名前・メモで検索" value={search} onChange={e => setSearch(e.target.value)}/></label><label className="inventory-status"><span>表示する状態</span><select value={status} onChange={e => setStatus(e.target.value as Status)}><option value="all">すべての状態</option><option value="usable">期限内・残量あり</option><option value="ending">判定日まで</option><option value="expired">期限切れ</option><option value="future">使用開始前</option><option value="empty">残量なし</option></select></label></div>
      {kind === 'ingredient' && <div className="inventory-categories" aria-label="食材の分類">{['すべて','魚','調味料','野菜・その他'].map(cat => <button key={cat} aria-pressed={category === cat} className={category === cat ? 'active' : ''} onClick={() => setCategory(cat)}>{cat}</button>)}</div>}
      <div className="inventory-list-caption"><span>{rows.length}件を表示</span><span>期限が近い順</span></div>
      <div className="inventory-list">{rows.map(l => {
        const item = l.kind === 'ingredient' ? s.items.find(i => i.id === l.itemId) : undefined;
        const dish = l.kind === 'dish' ? s.dishes.find(i => i.id === l.itemId) : undefined;
        const name = item?.name || dish?.name || '未登録の品目';
        const unit = item?.unit || portionUnit(dish);
        const expired = l.end < date, future = l.start > date, empty = l.qty === 0;
        const usableLots = item ? s.stocks.filter(x => x.kind === 'ingredient' && x.itemId === item.id && inDate(x,date)) : [];
        const days = item && item.daily > 0 ? n(usableLots.reduce((a,x) => a+x.qty,0)/item.daily) : null;
        const tone = expired ? 'red' : future || empty ? 'gray' : l.end === date ? 'orange' : 'green';
        return <article key={l.id} className={`inventory-row ${expired ? 'expired' : ''}`} aria-label={`${name} ${l.qty}${unit} ${l.end}まで`}>
          <div className="inventory-row-top"><div><span className="inventory-category">{item?.category || dish?.category || '品目未登録'}</span><h3>{name}</h3></div><span className={`badge ${tone}`}>{expired ? '期限切れ・計算対象外' : future ? '使用開始前・計算対象外' : empty ? '残量なし' : l.end === date ? `${date.slice(5).replace('-','/')}まで` : '期限内'}</span></div>
          <div className="inventory-row-body"><div className="inventory-quantity"><span>残っている量</span><strong>{l.qty.toLocaleString('ja-JP')}<small>{unit}</small></strong>{item?.category === '魚' && unit === '貫' && <small>お寿司にできる貫数</small>}</div><div className="inventory-dates"><span>{l.kind === 'ingredient' ? '使える期間' : '提供できる期間'}</span><strong>{l.start.replaceAll('-','/')} 〜 {l.end.replaceAll('-','/')}</strong>{days !== null && !expired && !future && <small>期限内の合計：目安 {days}日分 <span>（1日 {item!.daily}{unit}で計算）</span></small>}</div></div>
          {l.note && <p className="inventory-memo">{l.note}</p>}
          <div className="inventory-row-actions"><button className="btn" aria-label={`${name}の数量・期限を変更（${l.end}まで）`} onClick={() => onEdit({kind:'stock',id:l.id})}><Pencil size={16}/>数量・期限を変更</button>{expired && <button className="btn danger" onClick={() => onEdit({kind:'delete-stock',id:l.id})}><Trash2 size={16}/>この在庫を削除</button>}</div>
        </article>;
      })}</div>
      {!rows.length && <div className="inventory-empty"><PackageCheck size={30}/><h3>{!kindStocks.length ? (kind === 'ingredient' ? '食材の在庫を追加しましょう' : '仕込み済みの在庫はまだありません') : 'この条件の在庫はありません'}</h3><p>{!kindStocks.length ? (kind === 'ingredient' ? '品目・残っている量・使える期間を入力します。' : '登録すると、その分だけ必要な仕込み量が減ります。') : '検索や分類・状態を変更して確認できます。'}</p><button className="btn" onClick={!kindStocks.length ? addStock : reset}>{!kindStocks.length ? '在庫を追加' : '絞り込みを解除'}</button></div>}
    </section>
    <div className="inventory-guide"><h3>在庫を更新するとき</h3><p>同じ品目でも、入荷日・期限が違うものは別々に追加します。仕込みの完了チェックでは在庫は自動で増減しません。使った食材の残量と、出来上がった料理の量をそれぞれ更新してください。</p><p>「目安の日数」は数量から計算しています。使える期限は、登録した期間で確認してください。</p></div>
    <details className="inventory-settings panel"><summary>食材の名前・単位・1日の使用量を設定 <span>{s.items.length}品目</span></summary><div className="inventory-settings-body"><p>最初に決める基本設定です。在庫の追加は、上の「食材の在庫を追加」から行います。</p><button className="btn" onClick={() => onEdit({kind:'item'})}><Plus size={16}/>食材の基本情報を登録</button><div className="inventory-item-settings">{s.items.map(item => <button key={item.id} onClick={() => onEdit({kind:'item',id:item.id})}><span><strong>{item.name}</strong><small>単位：{item.unit}{item.daily > 0 ? ` · 1日 ${item.daily}${item.unit}` : ' · 1日の使用量は未設定'}</small></span><Pencil size={16}/></button>)}</div></div></details>
  </div>;
}
