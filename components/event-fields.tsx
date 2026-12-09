'use client';
import { useState } from 'react';
import { type Kitchen, minute } from '../lib/kitchen';

type Event = Kitchen['schedules'][string][number];
export function EventFields({ event, initialTime = '08:30' }: { event?: Event; initialTime?: string }) {
  const [start, setStart] = useState(event?.time || initialTime);
  const [end, setEnd] = useState(event?.end || '');
  const [title, setTitle] = useState(event?.title || '');
  const valid = !end || end > start;
  return <div className="event-fields">
    <label className="field"><span>予定の名前</span><input name="title" required maxLength={100} value={title} onChange={e => setTitle(e.target.value)} placeholder="例：朝礼、明日の献立を確認" autoFocus/></label>
    <div className="event-presets"><span>よく使う予定</span><div>{['準備','朝礼','お昼','掃除','提供開始','MTG','終礼'].map(label => <button type="button" key={label} onClick={() => setTitle(label)}>{label}</button>)}</div></div>
    <div className="form-grid"><label className="field"><span>開始時刻</span><input name="time" type="time" required value={start} onChange={e => setStart(e.target.value)}/></label><label className="field"><span>終了時刻（任意）</span><input name="end" type="time" value={end} aria-invalid={!valid} onChange={e => setEnd(e.target.value)}/></label></div>
    <div className={'event-preview' + (!valid ? ' invalid' : '')} aria-live="polite"><strong>{start || '--:--'}{end && ` 〜 ${end}`}</strong><span>{valid ? end ? `${minute(end) - minute(start)}分の予定` : '開始時刻のみで登録します' : '終了時刻は開始より後にしてください'}</span></div>
    <label className="field"><span>内容・連絡事項（任意）</span><textarea name="note" maxLength={300} rows={3} defaultValue={event?.note} placeholder="例：翌日の予約人数と、魚・調味料の在庫を確認"/></label>
    <p className="hint">仕込み以外の予定は、自由に入力できます。仕込み時間の変更は、緑色の仕込み欄から行ってください。</p>
  </div>;
}
