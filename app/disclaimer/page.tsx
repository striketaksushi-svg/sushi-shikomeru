import type { Metadata } from 'next';
import { disclaimerSections, disclaimerUpdated } from '../../lib/disclaimer';

export const metadata: Metadata = { title: '利用上の注意・免責事項 | 寿司仕込めるくん' };

export default function DisclaimerPage() {
  return <main className="disclaimer-page">
    <a className="disclaimer-brand" href="/"><img src="/favicon.svg" width="36" height="36" alt=""/>寿司仕込めるくん</a>
    <article><header><p className="eyebrow">ご利用の前に</p><h1>利用上の注意・免責事項</h1><p>最終更新：{disclaimerUpdated}</p></header>
      <p className="disclaimer-intro">サインインなしの公開環境は、誰もが同じデータを操作できる共有スペースです。入力・共有する情報をご確認のうえ、ご利用ください。</p>
      {disclaimerSections.map(section => <section key={section.title}><h2>{section.title}</h2><p>{section.text}</p></section>)}
      <a className="btn primary" href="/">アプリを開く</a>
    </article>
  </main>;
}
