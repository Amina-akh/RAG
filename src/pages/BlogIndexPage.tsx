import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { GlassPanel } from '@/components/ui/GlassPanel'
import {
  DEFAULT_FOLLOWING,
  getSocialUserById,
  ME_USER_ID,
  SOCIAL_USERS,
} from '@/lib/socialFeed'
import { useAppStateStore } from '@/store/appStateStore'
import { useBlogFeedStore } from '@/store/blogFeedStore'

type FeedTab = 'all' | 'following'
type SortMode = 'new' | 'hot'

type DraftState = {
  text: string
  tags: string
  photos: string
}

const initialDraft: DraftState = {
  text: '',
  tags: '',
  photos: '',
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('ru-RU', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.max(1, Math.floor(diff / 60000))
  if (m < 60) return `${m} мин назад`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h} ч назад`
  const d = Math.floor(h / 24)
  return `${d} д назад`
}

export function BlogIndexPage() {
  const posts = useBlogFeedStore((s) => s.posts)
  const setPosts = useBlogFeedStore((s) => s.setPosts)
  const myNickname = useBlogFeedStore((s) => s.myNickname)
  const setMyNickname = useBlogFeedStore((s) => s.setMyNickname)
  const recalculateBlogMetrics = useAppStateStore((s) => s.recalculateBlogMetrics)
  const [feedTab, setFeedTab] = useState<FeedTab>('all')
  const [sortMode, setSortMode] = useState<SortMode>('new')
  const [following, setFollowing] = useState<string[]>(DEFAULT_FOLLOWING)
  const [activeProfileId, setActiveProfileId] = useState<string>(ME_USER_ID)
  const [openComments, setOpenComments] = useState<Record<string, boolean>>({})
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({})
  const [replyTo, setReplyTo] = useState<Record<string, string | null>>({})
  const [draft, setDraft] = useState<DraftState>(initialDraft)
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null)
  const [showPreview, setShowPreview] = useState(false)

  useEffect(() => {
    recalculateBlogMetrics()
  }, [posts, recalculateBlogMetrics])

  const profile = useMemo(() => getSocialUserById(activeProfileId), [activeProfileId])
  const activeProfile = profile ?? SOCIAL_USERS[0]
  const normalizedMyNickname = myNickname.trim() || 'Вы'

  const getDisplayName = (userId: string) => {
    if (userId === ME_USER_ID) return normalizedMyNickname
    return getSocialUserById(userId)?.name ?? 'Автор'
  }

  const getDisplayAvatar = (userId: string) => {
    return getSocialUserById(userId)?.avatar ?? '/gallery/IMG_4032.JPG'
  }

  const filteredPosts = useMemo(() => {
    let source = [...posts]
    if (feedTab === 'following') {
      source = source.filter((p) => following.includes(p.authorId) || p.authorId === ME_USER_ID)
    }
    source.sort((a, b) => {
      if (sortMode === 'hot') {
        const ah = a.likes + a.comments.length * 2
        const bh = b.likes + b.comments.length * 2
        if (ah !== bh) return bh - ah
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
    return source
  }, [posts, feedTab, following, sortMode])

  const profilePosts = useMemo(
    () => posts.filter((p) => p.authorId === activeProfileId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [posts, activeProfileId],
  )

  const totalLikes = useMemo(() => posts.reduce((sum, p) => sum + p.likes, 0), [posts])
  const draftTagList = useMemo(
    () =>
      draft.tags
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
    [draft.tags],
  )
  const draftPhotos = useMemo(
    () =>
      draft.photos
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
    [draft.photos],
  )

  const toggleLike = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              likedByMe: !p.likedByMe,
              likes: p.likedByMe ? Math.max(0, p.likes - 1) : p.likes + 1,
            }
          : p,
      ),
    )
  }

  const addComment = (postId: string) => {
    const input = (commentInputs[postId] ?? '').trim()
    if (!input) return
    const parentId = replyTo[postId] ?? undefined
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: `${postId}-c-${Date.now()}`,
                  authorId: ME_USER_ID,
                  text: input,
                  createdAt: new Date().toISOString(),
                  parentId,
                },
              ],
            }
          : p,
      ),
    )
    setCommentInputs((prev) => ({ ...prev, [postId]: '' }))
    setReplyTo((prev) => ({ ...prev, [postId]: null }))
  }

  const removeMyComment = (postId: string, commentId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: p.comments.filter((c) => c.id !== commentId && c.parentId !== commentId),
            }
          : p,
      ),
    )
  }

  const reportComment = () => {
    window.alert('Жалоба отправлена модератору. Спасибо!')
  }

  const toggleFollow = (userId: string) => {
    if (userId === ME_USER_ID) return
    setFollowing((prev) => (prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]))
  }

  const saveDraft = () => {
    setDraftSavedAt(new Date().toISOString())
  }

  const publishPost = () => {
    if (!draft.text.trim()) return
    setPosts((prev) => [
      {
        id: `post-me-${Date.now()}`,
        authorId: ME_USER_ID,
        text: draft.text.trim(),
        photos: draftPhotos.length ? draftPhotos : ['/gallery/IMG_4031.JPG'],
        tags: draftTagList,
        createdAt: new Date().toISOString(),
        likes: 0,
        comments: [],
      },
      ...prev,
    ])
    setDraft(initialDraft)
    setDraftSavedAt(null)
    setShowPreview(false)
  }

  const removeMyPost = (postId: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId || p.authorId !== ME_USER_ID))
  }

  return (
    <div className="space-y-6 md:space-y-8">
      <section className="grid gap-4 md:gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <GlassPanel variant="raspberry" glow className="rounded-[2rem]">
          <p className="text-xs uppercase tracking-[0.32em] text-raspberry-deep drop-shadow-[0_1px_0_rgba(255,255,255,0.55)]">
            Блог сообщества
          </p>
          <h1 className="mt-3 font-display text-3xl text-taupe drop-shadow-[0_1px_0_rgba(255,255,255,0.6)] md:text-5xl">
            Образы, истории
            <br />
            и вдохновение
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-taupe">
            Делитесь снимками и мыслями, отмечайте тегами, отвечайте в комментариях — ваши публикации повышают заметность
            в ленте.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setFeedTab('all')}
              className={`rounded-full border px-4 py-2 text-xs uppercase tracking-[0.2em] transition ${
                feedTab === 'all'
                  ? 'border-raspberry/35 bg-white/70 text-taupe shadow-sm'
                  : 'border-taupe/15 bg-white/35 text-taupe-muted hover:bg-white/55'
              }`}
            >
              Все посты
            </button>
            <button
              type="button"
              onClick={() => setFeedTab('following')}
              className={`rounded-full border px-4 py-2 text-xs uppercase tracking-[0.2em] transition ${
                feedTab === 'following'
                  ? 'border-raspberry/35 bg-white/70 text-taupe shadow-sm'
                  : 'border-taupe/15 bg-white/35 text-taupe-muted hover:bg-white/55'
              }`}
            >
              Подписки
            </button>
            <button
              type="button"
              onClick={() => setSortMode((s) => (s === 'new' ? 'hot' : 'new'))}
              className="rounded-full border border-taupe/15 bg-white/40 px-4 py-2 text-xs uppercase tracking-[0.2em] text-taupe-muted transition hover:bg-white/60"
            >
              {sortMode === 'new' ? 'Сортировка: новые' : 'Сортировка: активность'}
            </button>
          </div>
        </GlassPanel>

        <GlassPanel variant="raspberry" className="rounded-[2rem]">
          <p className="text-xs uppercase tracking-[0.28em] text-taupe-muted">Сейчас в ленте</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/30 bg-white/14 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]">
              <p className="text-[11px] uppercase tracking-[0.2em] text-taupe-muted">Посты</p>
              <p className="mt-1 font-display text-2xl text-taupe">{posts.length}</p>
            </div>
            <div className="rounded-2xl border border-white/30 bg-white/14 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]">
              <p className="text-[11px] uppercase tracking-[0.2em] text-taupe-muted">Лайки</p>
              <p className="mt-1 font-display text-2xl text-taupe">{totalLikes}</p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-taupe">
            Черновик можно сохранить и вернуться позже. После публикации пост появляется в общей ленте и влияет на ваш охват.
          </p>
          <Link to="/dashboard" className="mt-4 inline-block">
            <Button variant="outline">К кабинету</Button>
          </Link>
        </GlassPanel>
      </section>

      <section className="grid gap-4 md:gap-6 xl:grid-cols-[1.1fr_1.55fr_0.85fr]">
        <GlassPanel variant="raspberry" className="h-fit rounded-[2rem] xl:order-1">
          <p className="text-xs uppercase tracking-[0.24em] text-taupe-muted">Редактор поста</p>
          <p className="mt-2 text-sm leading-relaxed text-taupe">
            Один пост, несколько фото, теги и предпросмотр перед публикацией.
          </p>
          <div className="mt-4 space-y-3">
            <input
              value={myNickname}
              onChange={(e) => setMyNickname(e.target.value)}
              placeholder="Ваш ник в блоге"
              className="w-full rounded-2xl border border-taupe/15 bg-white/75 px-4 py-3 text-sm text-ink placeholder:text-taupe-muted outline-none transition focus:border-raspberry/35 focus:bg-white"
            />
            <textarea
              value={draft.text}
              onChange={(e) => setDraft((d) => ({ ...d, text: e.target.value }))}
              placeholder="История образа, настроение, трансформация..."
              className="min-h-32 w-full rounded-2xl border border-taupe/15 bg-white/75 px-4 py-3 text-[15px] leading-relaxed text-ink placeholder:text-taupe-muted outline-none transition focus:border-raspberry/35 focus:bg-white"
            />
            <input
              value={draft.photos}
              onChange={(e) => setDraft((d) => ({ ...d, photos: e.target.value }))}
              placeholder="Ссылки на фото через запятую (или оставьте пустым — подставим кадр по умолчанию)"
              className="w-full rounded-2xl border border-taupe/15 bg-white/75 px-4 py-3 text-sm text-ink placeholder:text-taupe-muted outline-none transition focus:border-raspberry/35 focus:bg-white"
            />
            <input
              value={draft.tags}
              onChange={(e) => setDraft((d) => ({ ...d, tags: e.target.value }))}
              placeholder="Теги: стиль, образ, вдохновение"
              className="w-full rounded-2xl border border-taupe/15 bg-white/75 px-4 py-3 text-sm text-ink placeholder:text-taupe-muted outline-none transition focus:border-raspberry/35 focus:bg-white"
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="ghost" onClick={() => setShowPreview((v) => !v)}>
              {showPreview ? 'Скрыть превью' : 'Предпросмотр'}
            </Button>
            <Button variant="outline" onClick={saveDraft}>
              Сохранить черновик
            </Button>
            <Button variant="dark" onClick={publishPost}>
              Опубликовать
            </Button>
          </div>
          {draftSavedAt ? (
            <p className="mt-3 text-xs text-taupe-muted">Черновик сохранён: {formatDateTime(draftSavedAt)}</p>
          ) : null}
          {showPreview ? (
            <div className="mt-4 rounded-2xl border border-taupe/12 bg-white/50 p-4 shadow-inner">
              <p className="text-[10px] uppercase tracking-[0.25em] text-taupe-muted">Превью</p>
              <p className="mt-2 text-sm text-taupe">{draft.text || 'Текст поста...'}</p>
              <p className="mt-2 text-xs text-taupe-muted">@{normalizedMyNickname.replace(/\s+/g, '_').toLowerCase()}</p>
              {!!draftTagList.length && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {draftTagList.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/30 bg-white/10 px-2.5 py-1 text-[10px] uppercase tracking-[0.15em] text-taupe-muted"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : null}
        </GlassPanel>

        <div className="space-y-4 md:space-y-5 xl:order-2">
          {filteredPosts.map((post, idx) => {
            const authorName = getDisplayName(post.authorId)
            const authorAvatar = getDisplayAvatar(post.authorId)
            const commentsVisible = !!openComments[post.id]
            const rootComments = post.comments.filter((c) => !c.parentId)
            return (
              <motion.article
                key={post.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(0.08 * idx, 0.35), duration: 0.42 }}
              >
                <GlassPanel variant="raspberry" glow className="rounded-[2rem]">
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveProfileId(post.authorId)}
                      className="flex items-center gap-3 text-left"
                    >
                      <img
                        src={authorAvatar}
                        alt={authorName}
                        className="size-11 rounded-2xl border border-white/35 object-cover"
                      />
                      <div>
                        <p className="text-sm font-semibold text-taupe">{authorName}</p>
                        <p className="text-xs text-taupe-muted">{relativeTime(post.createdAt)}</p>
                      </div>
                    </button>
                    {post.authorId === ME_USER_ID ? (
                      <button
                        type="button"
                        onClick={() => removeMyPost(post.id)}
                        className="text-xs text-taupe-muted transition hover:text-taupe"
                      >
                        Удалить пост
                      </button>
                    ) : null}
                  </div>

                  <p className="mt-4 text-[15px] leading-[1.65] text-taupe">
                    {post.text}
                  </p>

                  <div className={`mt-4 grid gap-2 ${post.photos.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                    {post.photos.map((photo) => (
                      <motion.img
                        key={photo}
                        src={photo}
                        alt=""
                        className="h-full max-h-[340px] w-full rounded-3xl border border-white/25 object-cover shadow-[0_20px_36px_rgba(58,6,28,0.24)]"
                        whileHover={{ scale: 1.02 }}
                        transition={{ duration: 0.3 }}
                      />
                    ))}
                  </div>

                  {!!post.tags.length && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {post.tags.map((tag) => (
                        <span
                          key={`${post.id}-${tag}`}
                          className="rounded-full border border-white/30 bg-white/12 px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-taupe-muted"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={() => toggleLike(post.id)}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${
                        post.likedByMe
                          ? 'border-raspberry/40 bg-white/65 text-taupe shadow-sm'
                          : 'border-taupe/15 bg-white/35 text-taupe-muted hover:bg-white/55'
                      }`}
                    >
                      <motion.span
                        animate={post.likedByMe ? { scale: [1, 1.17, 1] } : { scale: 1 }}
                        transition={{ duration: 0.28 }}
                      >
                        ❤
                      </motion.span>
                      {post.likes}
                    </motion.button>
                    <button
                      type="button"
                      onClick={() => setOpenComments((prev) => ({ ...prev, [post.id]: !prev[post.id] }))}
                      className="rounded-full border border-taupe/12 bg-white/45 px-4 py-2 text-sm text-taupe transition hover:bg-white/70"
                    >
                      Комментарии ({post.comments.length})
                    </button>
                    <span className="text-xs text-taupe-muted">{formatDateTime(post.createdAt)}</span>
                  </div>

                  <AnimatePresence initial={false}>
                    {commentsVisible ? (
                      <motion.div
                        initial={{ opacity: 0, y: 8, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: 'auto' }}
                        exit={{ opacity: 0, y: -4, height: 0 }}
                        transition={{ duration: 0.25 }}
                        className="mt-4 overflow-hidden rounded-2xl border border-taupe/12 bg-white/48 p-3 shadow-inner"
                      >
                        <div className="space-y-3">
                          {rootComments.length ? (
                            rootComments.map((comment) => {
                              const commentAuthorName = getDisplayName(comment.authorId)
                              const commentAuthorAvatar = getDisplayAvatar(comment.authorId)
                              const children = post.comments.filter((c) => c.parentId === comment.id)
                              return (
                                <div key={comment.id} className="rounded-xl border border-taupe/10 bg-white/60 p-3">
                                  <div className="flex items-start gap-2">
                                    <img
                                      src={commentAuthorAvatar}
                                      alt={commentAuthorName}
                                      className="mt-0.5 size-7 rounded-xl border border-white/30 object-cover"
                                    />
                                    <div className="flex-1">
                                      <p className="text-xs text-taupe-muted">
                                        <span className="font-semibold text-taupe">{commentAuthorName}</span> ·{' '}
                                        {relativeTime(comment.createdAt)}
                                      </p>
                                      <p className="mt-1 text-sm text-taupe">{comment.text}</p>
                                      <div className="mt-2 flex gap-3 text-xs">
                                        <button
                                          type="button"
                                          onClick={() => setReplyTo((prev) => ({ ...prev, [post.id]: comment.id }))}
                                          className="text-taupe-muted transition hover:text-taupe"
                                        >
                                          Ответить
                                        </button>
                                        {comment.authorId === ME_USER_ID ? (
                                          <button
                                            type="button"
                                            onClick={() => removeMyComment(post.id, comment.id)}
                                            className="text-taupe-muted transition hover:text-taupe"
                                          >
                                            Удалить
                                          </button>
                                        ) : (
                                          <button
                                            type="button"
                                            onClick={reportComment}
                                            className="text-taupe-muted transition hover:text-taupe"
                                          >
                                            Пожаловаться
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                  {!!children.length && (
                                    <div className="mt-2 ml-7 space-y-2 border-l border-white/20 pl-3">
                                      {children.map((child) => {
                                        const replyAuthorName = getDisplayName(child.authorId)
                                        return (
                                          <div key={child.id} className="rounded-lg border border-taupe/8 bg-white/70 p-2">
                                            <p className="text-xs text-taupe-muted">
                                              <span className="font-semibold text-taupe">{replyAuthorName}</span> ·{' '}
                                              {relativeTime(child.createdAt)}
                                            </p>
                                            <p className="mt-1 text-sm text-taupe">{child.text}</p>
                                          </div>
                                        )
                                      })}
                                    </div>
                                  )}
                                </div>
                              )
                            })
                          ) : (
                            <p className="text-sm text-taupe-muted">Пока комментариев нет. Станьте первым.</p>
                          )}
                        </div>
                        <div className="mt-3 flex gap-2">
                          <input
                            value={commentInputs[post.id] ?? ''}
                            onChange={(e) => setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))}
                            placeholder={
                              replyTo[post.id] ? 'Ответ на комментарий...' : 'Добавьте комментарий...'
                            }
                            className="w-full rounded-full border border-taupe/15 bg-white/75 px-4 py-2 text-sm text-ink placeholder:text-taupe-muted/80 outline-none transition focus:border-raspberry/35 focus:bg-white"
                          />
                          <Button variant="outline" onClick={() => addComment(post.id)}>
                            Отправить
                          </Button>
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </GlassPanel>
              </motion.article>
            )
          })}
        </div>

        <div className="space-y-4 md:space-y-5 xl:order-3">
          <GlassPanel variant="raspberry" className="rounded-[2rem]">
            <p className="text-xs uppercase tracking-[0.24em] text-taupe-muted">Профиль</p>
            <div className="mt-3 flex items-start gap-3">
              <img
                src={activeProfile.avatar}
                alt={activeProfile.name}
                className="size-16 rounded-full border border-white/35 object-cover shadow-[0_8px_20px_rgba(120,67,91,0.25)]"
              />
              <div>
                <p className="font-display text-2xl text-taupe">
                  {activeProfile.id === ME_USER_ID ? normalizedMyNickname : activeProfile.name}
                </p>
                <p className="text-xs text-taupe-muted">
                  @
                  {activeProfile.id === ME_USER_ID
                    ? normalizedMyNickname.replace(/\s+/g, '_').toLowerCase()
                    : activeProfile.id}
                </p>
                <p className="mt-1 text-xs text-taupe-muted">
                  {activeProfile.followers} подписчиков · {activeProfile.following} подписок
                </p>
              </div>
            </div>
            <p className="mt-3 text-sm text-taupe-muted">{activeProfile.bio}</p>
            {activeProfile.id !== ME_USER_ID ? (
              <button
                type="button"
                onClick={() => toggleFollow(activeProfile.id)}
                className={`mt-3 rounded-full border px-4 py-2 text-xs uppercase tracking-[0.15em] transition ${
                  following.includes(activeProfile.id)
                    ? 'border-raspberry/35 bg-white/65 text-taupe shadow-sm'
                    : 'border-taupe/15 bg-white/35 text-taupe-muted hover:bg-white/55'
                }`}
              >
                {following.includes(activeProfile.id) ? 'Вы подписаны' : 'Подписаться'}
              </button>
            ) : null}
            <div className="mt-4 grid grid-cols-2 gap-2 text-center">
              <div className="rounded-2xl border border-white/25 bg-white/10 p-2">
                <p className="text-[10px] uppercase tracking-[0.2em] text-taupe-muted">Посты</p>
                <p className="mt-1 font-display text-xl text-taupe">{profilePosts.length}</p>
              </div>
              <div className="rounded-2xl border border-white/25 bg-white/10 p-2">
                <p className="text-[10px] uppercase tracking-[0.2em] text-taupe-muted">Подписок</p>
                <p className="mt-1 font-display text-xl text-taupe">{activeProfile.following}</p>
              </div>
            </div>
          </GlassPanel>

          <GlassPanel variant="raspberry" className="rounded-[2rem]">
            <p className="text-xs uppercase tracking-[0.24em] text-taupe-muted">Авторы</p>
            <div className="mt-3 space-y-2">
              {SOCIAL_USERS.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between rounded-2xl border border-white/20 bg-white/10 px-3 py-2"
                >
                  <button type="button" onClick={() => setActiveProfileId(user.id)} className="flex items-center gap-2">
                    <img src={user.avatar} alt={user.name} className="size-8 rounded-xl border border-white/30 object-cover" />
                    <span className="text-sm text-taupe">{user.id === ME_USER_ID ? normalizedMyNickname : user.name}</span>
                  </button>
                  {user.id !== ME_USER_ID ? (
                    <button
                      type="button"
                      onClick={() => toggleFollow(user.id)}
                      className={`rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.15em] transition ${
                        following.includes(user.id)
                          ? 'border-raspberry/35 bg-white/65 text-taupe shadow-sm'
                          : 'border-taupe/15 bg-white/35 text-taupe-muted hover:bg-white/55'
                      }`}
                    >
                      {following.includes(user.id) ? 'Подписка' : 'Подписаться'}
                    </button>
                  ) : (
                    <span className="text-[10px] text-taupe-muted">Это вы</span>
                  )}
                </div>
              ))}
            </div>
          </GlassPanel>

          <GlassPanel variant="raspberry" className="rounded-[2rem]">
            <p className="text-xs uppercase tracking-[0.24em] text-taupe-muted">Сетка профиля</p>
            <div className="mt-3 columns-3 gap-2">
              {profilePosts.flatMap((p) => p.photos).slice(0, 9).map((photo) => (
                <img
                  key={photo}
                  src={photo}
                  alt=""
                  className="mb-2 h-auto w-full break-inside-avoid rounded-xl border border-white/25 object-cover"
                />
              ))}
            </div>
          </GlassPanel>
        </div>
      </section>
    </div>
  )
}
