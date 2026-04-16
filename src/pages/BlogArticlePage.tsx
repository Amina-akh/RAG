import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { GlassPanel } from '@/components/ui/GlassPanel'

export function BlogArticlePage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 py-10">
      <GlassPanel variant="raspberry" glow className="text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-raspberry-deep">Обновление раздела</p>
        <h1 className="mt-3 font-display text-4xl text-taupe">Блог стал визуальной платформой</h1>
        <p className="mt-4 text-sm text-taupe-muted">
          Мы объединили публикации, фото-карусели, профили, лайки и комментарии в единую UGC-ленту блога.
          Перейдите в раздел блога, чтобы открыть обновлённый формат.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/blog">
            <Button variant="dark">Открыть блог</Button>
          </Link>
          <Link to="/dashboard">
            <Button variant="outline">К кабинету</Button>
          </Link>
        </div>
      </GlassPanel>
    </div>
  )
}
