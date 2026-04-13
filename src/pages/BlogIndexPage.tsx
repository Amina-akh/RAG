import { motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { GlassPanel } from '@/components/ui/GlassPanel'
import { BLOG_POSTS } from '@/lib/blogPosts'

const fade = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4 },
}

export function BlogIndexPage() {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<string | null>(null)

  const cats = useMemo(() => {
    const s = new Set(BLOG_POSTS.map((p) => p.category))
    return [...s]
  }, [])

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase()
    return BLOG_POSTS.filter((p) => {
      const okCat = !cat || p.category === cat
      if (!t) return okCat
      const okText =
        p.title.toLowerCase().includes(t) ||
        p.excerpt.toLowerCase().includes(t) ||
        p.category.toLowerCase().includes(t)
      return okCat && okText
    })
  }, [q, cat])

  return (
    <div className="space-y-10 pb-16">
      <div>
        <p className="text-xs uppercase tracking-[0.35em] text-neon">Блок</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight text-taupe md:text-5xl">Материалы о стиле</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-taupe-muted">
          Типажи, архетипы, подача, гардероб и психология образа — короткие статьи, которые можно читать между делом
          и возвращаться к ним из кабинета.
        </p>
      </div>

      <GlassPanel className="border-white/40 bg-white/35">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <label className="block flex-1 text-xs uppercase tracking-[0.2em] text-taupe-muted">
            Поиск
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="типаж, архетип, цвет…"
              className="mt-2 w-full rounded-2xl border border-white/50 bg-white/10 px-4 py-3 text-sm text-taupe outline-none backdrop-blur-md focus:border-neon/50"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCat(null)}
              className={`rounded-full px-4 py-2 text-xs font-medium tracking-wide transition hover:-translate-y-0.5 hover:translate-x-1 ${
                !cat
                  ? 'border border-[#dfaac3]/70 bg-gradient-to-b from-white/90 via-[#f8e7ef]/68 to-[#f3cede]/62 text-[#604255] shadow-[inset_0_1px_0_rgba(255,255,255,0.94),0_10px_24px_rgba(214,126,166,0.22)]'
                  : 'border border-white/55 bg-white/25 text-taupe-muted hover:border-[#dfaac3]/65'
              }`}
            >
              Все
            </button>
            {cats.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`rounded-full px-4 py-2 text-xs font-medium tracking-wide transition hover:-translate-y-0.5 hover:translate-x-1 ${
                  cat === c
                    ? 'border border-[#dfaac3]/70 bg-gradient-to-b from-white/90 via-[#f8e7ef]/68 to-[#f3cede]/62 text-[#604255] shadow-[inset_0_1px_0_rgba(255,255,255,0.94),0_10px_24px_rgba(214,126,166,0.22)]'
                    : 'border border-white/55 bg-white/25 text-taupe-muted hover:border-[#dfaac3]/65'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </GlassPanel>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((p, i) => (
          <motion.article key={p.slug} {...fade} transition={{ delay: i * 0.02 }}>
            <Link to={`/blog/${p.slug}`} className="group block h-full">
              <GlassPanel className="h-full border-white/45 bg-white/30 transition group-hover:border-neon/40 group-hover:bg-white/45">
                <p className="text-[10px] uppercase tracking-[0.25em] text-neon">{p.category}</p>
                <h2 className="mt-2 font-display text-xl tracking-tight text-taupe group-hover:text-neon-strong">
                  {p.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-taupe-muted">{p.excerpt}</p>
                <p className="mt-4 text-xs text-white/40">
                  {p.dateIso} · {p.readMin} мин
                </p>
              </GlassPanel>
            </Link>
          </motion.article>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="text-center text-sm text-taupe-muted">Ничего не найдено — сбросьте фильтры.</p>
      ) : null}
    </div>
  )
}
