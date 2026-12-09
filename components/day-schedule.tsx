'use client';
import { CalendarDays, Clock3, Pencil, Plus, Utensils, ChevronDown } from 'lucide-react';
import { type Kitchen, type Task, clock, defaultSchedule, formatDate, minute } from '../lib/kitchen';

type Edit = (modal: { kind: string; id?: string; data?: { time?: string } }) => void;
type Props = { s: Kitchen; date: string; tasks: Task[]; stale: boolean; onEdit: Edit; onPrep: () => void };

function entries(s: Kitchen, date: string) {
  return [
    ...(s.schedules[date] ?? defaultSchedule()).map(event => ({ ...event, prep: false })),
    { id: 'prep', time: s.settings.start, end: s.settings.end, title: '仕込み', note: '', prep: true },
  ].sort((a, b) => a.time.localeCompare(b.time));
}

export function ScheduleSummary({ s, date, onOpen }: Pick<Props, 's' | 'date'> & { onOpen: () => void }) {
  return <aside className="panel schedule-summary">
    <div className="panel-heading"><div><h2><CalendarDays size={20}/>1日の予定</h2><p>準備から終礼まで、時刻順に確認</p></div></div>
    <ol>{entries(s, date).map(event => <li key={(event.prep ? 'prep-' : 'event-') + event.id} className={event.prep ? 'summary-prep' : ''}>
      <div><time>{event.time}</time>{event.end && <small>〜 {event.end}</small>}</div><strong>{event.title}</strong>
    </li>)}</ol>
    <button className="btn primary" onClick={onOpen}><CalendarDays size={17}/>予定を大きく表示・編集</button>
  </aside>;
}

export function DaySchedule({ s, date, tasks, stale, onEdit, onPrep }: Props) {
  const events = s.schedules[date] ?? defaultSchedule();
  const all = entries(s, date);
  const last = [...all].map(e => e.end || e.time).sort().at(-1)!;
  const isTemplate = !Object.hasOwn(s.schedules, date);
  return <div className="day-schedule">
    <div className="day-overview">
      <div><span>この日の予定</span><strong>{all[0].time} <span>〜</span> {last}</strong><small>開始・終了の記載がある時刻</small></div>
      <div className="day-overview-prep"><span><Utensils size={16}/>仕込み時間</span><strong>{s.settings.start} <span>〜</span> {s.settings.end}</strong><small>{minute(s.settings.end) - minute(s.settings.start)}分 · {s.staff.filter(p => p.active).length}名が参加</small></div>
      <div><span>仕込み以外の予定</span><strong>{events.length}<span> 件</span></strong><small>朝礼・食事・掃除などを自由に登録</small></div>
    </div>
    <section className="panel day-agenda" aria-label="1日のスケジュール">
      <div className="day-agenda-heading"><div><h2>{formatDate(date)}の流れ</h2><p>上から時刻順です。各予定の「編集」で変更できます。</p></div><button className="btn primary" onClick={() => onEdit({ kind: 'event', data: { time: last } })}><Plus size={18}/>予定を追加</button></div>
      {isTemplate && <p className="schedule-template-note">基本の予定を表示しています。追加・編集すると、この日の予定として保存されます。</p>}
      <ol className="day-agenda-list">{all.map(event => <li className={'day-entry' + (event.prep ? ' day-entry-prep' : '')} key={(event.prep ? 'prep-' : 'event-') + event.id}>
        <div className="day-entry-time"><time>{event.time}</time>{event.end && <><span>〜 {event.end}</span><small>{minute(event.end) - minute(event.time)}分</small></>}</div>
        <div className="day-entry-card">
          <div className="day-entry-heading"><div><h3>{event.prep && <Utensils size={19}/>} {event.title}</h3>{event.prep && <p className="day-prep-meta">{tasks.length}作業 · 完了 {tasks.filter(t => t.done).length}/{tasks.length}</p>}</div><button className="btn small" aria-label={event.prep ? '仕込み時間を変更' : `${event.time} ${event.title}を編集`} onClick={() => onEdit({ kind: event.prep ? 'settings' : 'event', id: event.prep ? undefined : event.id })}><Pencil size={15}/>{event.prep ? '時間を変更' : '編集'}</button></div>
          {!event.prep && event.note && <p className="day-entry-note">{event.note}</p>}
          {event.prep && <>
            <p className="day-prep-help">仕込み時間は全日共通の設定です。作業ごとの時間・担当は下から確認できます。</p>
            {stale && <div className="day-stale"><span>献立や設定が変わっています。仕込み計画を再作成してください。</span><button className="btn small" onClick={() => onEdit({ kind: 'regenerate' })}>計画を再作成</button></div>}
            <details className="day-prep-details"><summary><span>仕込みの作業・担当を見る <b>{tasks.length}件</b></span><ChevronDown size={18}/></summary>
              {tasks.length ? <ul>{[...tasks].sort((a, b) => a.start - b.start).map(task => <li key={task.id}>
                <time>{clock(task.start)}〜{clock(task.end)}</time><div><strong>{task.name}</strong><span>担当：{task.staffIds.map(id => s.staff.find(p => p.id === id)?.name).filter(Boolean).join('・') || '未割当'}{task.done ? ' · 完了' : ''}</span></div><button className="btn small" aria-label={`${task.name}の時間・担当を編集`} onClick={() => onEdit({ kind: 'task', id: task.id })}>編集</button>
              </li>)}</ul> : <p>この日の仕込み作業はありません。献立と在庫を確認してください。</p>}
              <button className="text-btn" onClick={onPrep}>仕込みリストで進み具合を確認</button>
            </details>
          </>}
        </div>
      </li>)}</ol>
      {!events.length && <p className="schedule-template-note">仕込み以外の予定はまだありません。「予定を追加」から登録できます。</p>}
      <div className="day-agenda-footer"><Clock3 size={17}/><p>終了時刻は任意です。入力のない予定は、開始時刻だけを表示します。予定は選んだ日付に保存されます。</p></div>
    </section>
  </div>;
}
