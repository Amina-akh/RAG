import { motion } from 'framer-motion'
import { Link, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { GlassPanel } from '@/components/ui/GlassPanel'
import { getPostBySlug } from '@/lib/blogPosts'

export function BlogArticlePage() {
  const { slug } = useParams()
  const post = slug ? getPostBySlug(slug) : undefined

  if (!post) {
    return (
      <div className="py-20 text-center">
        <p className="text-taupe-muted">Статья не найдена.</p>
        <Link to="/blog" className="mt-6 inline-block">
          <Button variant="outline">К блогу</Button>
        </Link>
      </div>
    )
  }

  return (
    <article className="mx-auto max-w-3xl space-y-8 pb-20">
      <Link
        to="/blog"
        className="inline-flex text-xs font-medium uppercase tracking-[0.2em] text-neon hover:text-accent-hot"
      >
        ← Блог
      </Link>
      <header>
        <p className="text-xs uppercase tracking-[0.3em] text-neon">{post.category}</p>
        <motion.h1
          className="mt-3 font-display text-4xl tracking-tight text-taupe md:text-5xl"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {post.title}
        </motion.h1>
        <p className="mt-2 text-sm text-taupe-muted">
          {post.dateIso} · {post.readMin} мин чтения
        </p>
      </header>
      <GlassPanel className="border-white/45 bg-white/35">
        <p className="text-lg leading-relaxed text-taupe/90">{post.excerpt}</p>
      </GlassPanel>
      <div className="space-y-6 text-base leading-relaxed text-taupe/85">
        {post.blocks.map((para, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * i }}
          >
            {para}
          </motion.p>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <Link to="/blog">
          <Button variant="dark">Другие статьи</Button>
        </Link>
        <Link to="/quiz">
          <Button variant="outline">Пройти анкету</Button>
        </Link>
      </div>
    </article>
  )
}
