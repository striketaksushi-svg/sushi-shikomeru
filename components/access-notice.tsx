import { Globe2, ShieldCheck } from 'lucide-react';

export function AccessNotice({ restricted = false }: { restricted?: boolean }) {
  return <section className={'access-notice' + (restricted ? ' restricted' : '')} aria-label="アクセス範囲と利用上の注意">
    {restricted ? <ShieldCheck size={22}/> : <Globe2 size={22}/>}
    <div><strong>{restricted ? 'アクセス制限のある共有スペース' : 'サインイン不要の共有スペース'}</strong>
      <p>{restricted ? '利用を許可された人が、同じデータを閲覧・変更・削除できます。' : 'URLを知っている人は誰でも、同じデータを閲覧・変更・削除できます。個人情報や機密情報は入力しないでください。'}</p>
    </div>
    <a href="/disclaimer" target="_blank" rel="noopener">利用上の注意・免責事項<span className="sr-only">（新しいタブ）</span></a>
  </section>;
}
