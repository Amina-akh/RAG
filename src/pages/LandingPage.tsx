import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { BlogPopularityWidget } from '@/components/ui/BlogPopularityWidget'
import { Button } from '@/components/ui/Button'
import { GlassPanel } from '@/components/ui/GlassPanel'
import { GALLERY_IMAGES } from '@/lib/galleryImages'

const fadeTransition = { duration: 0.6, ease: 'easeOut' as const }

const fade = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: fadeTransition,
}

export function LandingPage() {
  return (
    <div className="space-y-20 md:space-y-28">
      <section className="grid items-center gap-8 md:gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <motion.p
            className="text-[10px] uppercase tracking-[0.35em] text-[#8e6678]"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            Идеальный силуэт
          </motion.p>
          <motion.h1
            className="mt-4 font-display text-4xl font-semibold leading-[1.03] tracking-tight text-[#46333d] md:text-6xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.7 }}
          >
            Perfect silhouette
          </motion.h1>
          <motion.p
            className="mt-5 max-w-xl text-base leading-relaxed text-[#4a3540] md:text-lg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45 }}
          >
            За несколько минут анкета и алгоритм собирают образ именно под вас — цвет, линия силуэта и характер. Вы
            получаете понятную матрицу и подборки, чтобы собрать вид, который садится без компромиссов; в блоге — ваша
            лента и рост охвата.
          </motion.p>
          <motion.div
            className="mt-10 flex flex-wrap gap-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
          >
            <Link to="/quiz">
              <Button variant="dark">Пройти анкету</Button>
            </Link>
            <Link to="/blog">
              <Button variant="outline">Блог</Button>
            </Link>
            <a href="#how">
              <Button variant="ghost">Как это работает</Button>
            </a>
          </motion.div>
          <motion.div
            className="mt-10 grid grid-cols-3 gap-3 border-t border-taupe/12 pt-7 text-xs text-[#826572] shadow-[0_-1px_0_rgba(255,255,255,0.65)] md:mt-14 md:gap-6 md:pt-10 md:text-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            <div>
              <p className="font-display text-xl text-[#4b3742] md:text-2xl">50+</p>
              <p className="text-taupe-muted">архетипов</p>
            </div>
            <div>
              <p className="font-display text-xl text-[#4b3742] md:text-2xl">12</p>
              <p className="text-taupe-muted">шагов анкеты</p>
            </div>
            <div>
              <p className="font-display text-xl text-[#4b3742] md:text-2xl">25+</p>
              <p className="text-taupe-muted">материалов в блоге</p>
            </div>
          </motion.div>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28, duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
          className="relative min-h-[46vh] overflow-visible"
        >
          <div className="pointer-events-none absolute inset-0 rounded-[2rem] bg-[radial-gradient(ellipse_56%_44%_at_50%_48%,rgba(170,91,126,0.14),transparent_70%)] blur-3xl" />
          <div className="relative z-[1] flex w-full flex-col items-stretch justify-center gap-5">
            <motion.div
              className="rounded-[1.75rem] border border-white/55 bg-gradient-to-br from-white/42 via-[#faf0f5]/36 to-[#ecd8e8]/30 p-[3px] shadow-[0_8px_32px_rgba(110,68,88,0.08),0_2px_8px_rgba(90,52,72,0.05),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-2xl ring-1 ring-white/25"
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            >
              <BlogPopularityWidget
                showHeader={false}
                className="rounded-[calc(1.75rem-3px)] border border-taupe/[0.08] bg-white/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.65),inset_0_0_0_1px_rgba(255,255,255,0.12)]"
              />
            </motion.div>
            <p className="text-center text-[12px] leading-snug text-[#4f3a48]">
              Охват считается от анкеты и ваших постов: новые публикации и отклик аудитории поднимают показатель.
            </p>
          </div>
        </motion.div>
      </section>

      <section aria-label="Галерея образов">
        <motion.div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between" {...fade}>
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-raspberry">Живые силуэты</p>
            <h2 className="mt-2 font-display text-3xl text-taupe md:text-4xl">Настроение линии и фактуры</h2>
            <p className="mt-3 max-w-xl text-sm text-taupe-muted">
              Кадры из подборок: пиджаки, юбки, платья и акценты — как ориентир для вашей матрицы.
            </p>
          </div>
        </motion.div>
        <div className="mt-10 columns-2 gap-3 sm:columns-3 md:gap-4 lg:columns-4">
          {GALLERY_IMAGES.map((src, i) => (
            <motion.div
              key={src}
              className="mb-3 break-inside-avoid overflow-hidden rounded-2xl border border-raspberry/20 bg-white/40 shadow-[0_12px_40px_rgba(194,24,91,0.08)] backdrop-blur-sm md:mb-4"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.45, delay: Math.min(i * 0.04, 0.5) }}
            >
              <img
                src={src}
                alt=""
                className="h-auto w-full object-cover transition duration-500 hover:scale-[1.02]"
                loading={i < 6 ? 'eager' : 'lazy'}
                decoding="async"
              />
            </motion.div>
          ))}
        </div>
      </section>

      <section id="how" className="scroll-mt-28">
        <motion.h2 className="font-display text-3xl text-taupe md:text-4xl" {...fade}>
          Как это работает
        </motion.h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              t: '01',
              h: 'Анкета',
              p: 'Пять шагов про архетип самоподачи и семь визуальных — цветотип, типаж, фигура.',
            },
            {
              t: '02',
              h: 'Алгоритм',
              p: 'Сезон и Kibbe-inspired баллы плюс архетипическая ось — связка смысла и линии.',
            },
            {
              t: '03',
              h: 'Матрица',
              p: 'Регистрация, живая матрица, кабинет и история образов.',
            },
          ].map((item, i) => (
            <motion.div key={item.t} {...fade} transition={{ ...fadeTransition, delay: i * 0.08 }}>
              <GlassPanel variant="raspberry" glow className="h-full border-raspberry/25">
                <p className="text-xs font-medium tracking-wider text-raspberry">{item.t}</p>
                <h3 className="mt-3 font-display text-xl text-raspberry-deep">{item.h}</h3>
                <p className="mt-3 text-sm leading-relaxed text-taupe/70">{item.p}</p>
              </GlassPanel>
            </motion.div>
          ))}
        </div>
      </section>

      <section>
        <motion.h2 className="font-display text-3xl text-taupe md:text-4xl" {...fade}>
          Примеры результатов
        </motion.h2>
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {[
            {
              tag: 'Winter · Dramatic',
              copy: 'Контрастный холодный набор и графичный силуэт — монохром, чистые линии.',
            },
            {
              tag: 'Autumn · Natural',
              copy: 'Тёплая глубина и расслабленные пропорции — лён, шерсть, природные фактуры.',
            },
          ].map((c, i) => (
            <motion.div key={c.tag} {...fade} transition={{ ...fadeTransition, delay: i * 0.06 }}>
              <GlassPanel variant="raspberry" glow className="border-raspberry/25">
                <p className="text-xs uppercase tracking-[0.2em] text-raspberry">{c.tag}</p>
                <p className="mt-4 text-taupe/75">{c.copy}</p>
              </GlassPanel>
            </motion.div>
          ))}
        </div>
      </section>

      <section>
        <motion.h2 className="font-display text-3xl text-taupe md:text-4xl" {...fade}>
          Отзывы
        </motion.h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              q: '«Использую матрицу на консультациях: клиентка сразу видит, почему ей подходят именно эти линии и цвета.»',
              a: 'Марина К., стилист-имиджмейкер',
            },
            {
              q: '«Сервис помог структурировать капсулу и сократил мои созвоны по подбору образов почти вдвое.»',
              a: 'Ольга Р., fashion-дизайнер',
            },
            {
              q: '«Рекомендую ученицам как рабочий инструмент: анкета и матрица дают внятный маршрут, а не хаос.»',
              a: 'Ирина С., преподаватель школы стиля',
            },
          ].map((x, i) => (
            <motion.div key={x.a} {...fade} transition={{ ...fadeTransition, delay: i * 0.05 }}>
              <GlassPanel variant="raspberry" className="border-raspberry/20">
                <p className="text-sm italic text-taupe/80">{x.q}</p>
                <p className="mt-4 text-xs uppercase tracking-[0.2em] text-raspberry/80">{x.a}</p>
              </GlassPanel>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="pricing">
        <motion.h2 className="font-display text-3xl text-taupe md:text-4xl" {...fade}>
          Тарифы
        </motion.h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#4d3f49]">
          Старт — один образ и подборки в магазине. Подписка и пакеты дают больше образов и материалов. Ниже — живые
          консультации со стилистом в том же формате карточек, с акцентом на сопровождение.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            { n: 'Старт', p: '0 ₽', f: ['Тест', '1 образ', 'Подборки в магазине'], h: false },
            { n: 'Подписка', p: '690 ₽ / мес', f: ['Больше образов и ссылок', 'Расширенная типажная часть'], h: true },
            { n: 'Сезон', p: '4 900 ₽', f: ['Капсула на сезон', 'Расширенные подборки'] },
            { n: 'Полный разбор', p: '9 900 ₽', f: ['Максимум ссылок в приложении', 'Глубокая матрица'] },
          ].map((t, i) => (
            <motion.div key={t.n} {...fade} transition={{ ...fadeTransition, delay: i * 0.05 }}>
              <GlassPanel
                variant={t.h ? 'raspberry' : 'cosmic'}
                glow={t.h}
                className={
                  t.h
                    ? 'h-full border-raspberry/35 bg-gradient-to-b from-white/50 via-raspberry-soft/40 to-white/30'
                    : 'h-full'
                }
              >
                <p className="text-xs uppercase tracking-[0.25em] text-raspberry/90">{t.n}</p>
                <p className="mt-2 font-display text-2xl text-taupe">{t.p}</p>
                <ul className="mt-4 space-y-2 text-sm text-taupe/60">
                  {t.f.map((line) => (
                    <li key={line}>— {line}</li>
                  ))}
                </ul>
                <Link to="/quiz" className="mt-6 inline-block w-full">
                  <Button variant={t.h ? 'dark' : 'outline'} className="w-full">
                    Начать
                  </Button>
                </Link>
              </GlassPanel>
            </motion.div>
          ))}
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            { n: '1 час со стилистом', p: '12 000 ₽', f: ['Онлайн-разбор', 'Фокус на гардеробе'] },
            { n: '2,5 часа', p: '24 000 ₽', f: ['Углублённый разбор', 'План обновлений'] },
            { n: 'Месяц сопровождения', p: '69 000 ₽', f: ['Стилист на месяц', 'Обновление образов'] },
          ].map((t, i) => (
            <motion.div key={t.n} {...fade} transition={{ ...fadeTransition, delay: 0.2 + i * 0.05 }}>
              <GlassPanel
                variant="cosmic"
                className="h-full border-[#c9a86c]/35 ring-1 ring-[#c9a86c]/25 shadow-[0_12px_40px_rgba(90,60,40,0.12)]"
              >
                <p className="text-xs uppercase tracking-[0.25em] text-[#7a5f50]">{t.n}</p>
                <p className="mt-2 font-display text-2xl text-taupe">{t.p}</p>
                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[#4d3f49]">
                  {t.f.map((line) => (
                    <li key={line}>— {line}</li>
                  ))}
                </ul>
              </GlassPanel>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  )
}
