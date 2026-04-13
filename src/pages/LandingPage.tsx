import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { InnovationAura } from '@/components/hero/InnovationAura'
import { LuxGlass3D } from '@/components/hero/LuxGlass3D'
import { Button } from '@/components/ui/Button'
import { GlassPanel } from '@/components/ui/GlassPanel'

const fadeTransition = { duration: 0.6, ease: 'easeOut' as const }

const fade = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: fadeTransition,
}

export function LandingPage() {
  return (
    <div className="space-y-32">
      <section className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <motion.p
            className="text-xs uppercase tracking-[0.35em] text-neon"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            Идеальный силуэт
          </motion.p>
          <motion.h1
            className="mt-4 font-display text-5xl font-semibold leading-[1.02] tracking-tight text-taupe md:text-6xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.7 }}
          >
            Perfect silhouette:
            <br />
            12 шагов до готового образа.
          </motion.h1>
          <motion.p
            className="mt-6 max-w-xl text-lg text-taupe-muted"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45 }}
          >
            Анкета по архетипам самоподачи и визуальным шагам, матрица цветотипа и линии, подборки на Wildberries и
            блог о стиле — всё в одном спокойном интерфейсе.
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
            className="mt-14 grid grid-cols-3 gap-6 border-t border-white/35 pt-10 text-sm text-taupe-muted"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            <div>
              <p className="font-display text-2xl text-taupe">8</p>
              <p className="text-taupe-muted">архетипов</p>
            </div>
            <div>
              <p className="font-display text-2xl text-taupe">12</p>
              <p className="text-taupe-muted">шагов анкеты</p>
            </div>
            <div>
              <p className="font-display text-2xl text-taupe">25+</p>
              <p className="text-taupe-muted">материалов в блоге</p>
            </div>
          </motion.div>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28, duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
        >
          <LuxGlass3D>
            <div className="relative isolate min-h-[min(52vh,520px)] w-full">
              <div className="relative z-[1] flex w-full items-center justify-center">
                <InnovationAura />
              </div>
            </div>
          </LuxGlass3D>
        </motion.div>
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
              <GlassPanel className="h-full">
                <p className="text-xs text-neon">{item.t}</p>
                <h3 className="mt-3 font-display text-xl text-taupe">{item.h}</h3>
                <p className="mt-3 text-sm leading-relaxed text-taupe/55">{item.p}</p>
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
              <GlassPanel glow>
                <p className="text-xs uppercase tracking-[0.2em] text-neon">{c.tag}</p>
                <p className="mt-4 text-taupe/70">{c.copy}</p>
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
              <GlassPanel>
                <p className="text-sm italic text-taupe/75">{x.q}</p>
                <p className="mt-4 text-xs uppercase tracking-[0.2em] text-taupe/40">{x.a}</p>
              </GlassPanel>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="pricing">
        <motion.h2 className="font-display text-3xl text-taupe md:text-4xl" {...fade}>
          Тарифы
        </motion.h2>
        <p className="mt-4 max-w-2xl text-sm text-taupe/55">
          Старт: один образ и ссылки Wildberries. Подписка и пакеты — больше образов и материалов. VIP — живое
          сопровождение стилиста.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            { n: 'Старт', p: '0 ₽', f: ['Тест', '1 образ', 'Ссылки WB'], h: false },
            { n: 'Подписка', p: '690 ₽ / мес', f: ['Больше образов и ссылок', 'Расширенная типажная часть'], h: true },
            { n: 'Сезон', p: '4 900 ₽', f: ['Капсула на сезон', 'Расширенные подборки'] },
            { n: 'Полный разбор', p: '9 900 ₽', f: ['Максимум ссылок в приложении', 'Глубокая матрица'] },
          ].map((t, i) => (
            <motion.div key={t.n} {...fade} transition={{ ...fadeTransition, delay: i * 0.05 }}>
              <GlassPanel
                glow={t.h}
                className={
                  t.h
                    ? 'h-full border-white/40 bg-gradient-to-b from-white/20 via-white/10 to-white/5'
                    : 'h-full'
                }
              >
                <p className="text-xs uppercase tracking-[0.25em] text-taupe/45">{t.n}</p>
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
            { n: 'VIP 1 час', p: '12 000 ₽', f: ['Стилист онлайн', 'Разбор гардероба'] },
            { n: 'VIP 2,5 часа', p: '24 000 ₽', f: ['Углублённый разбор', 'План обновлений'] },
            { n: 'VIP месяц', p: '69 000 ₽', f: ['Сопровождение месяц', 'Полная перестройка образов'] },
          ].map((t, i) => (
            <motion.div key={t.n} {...fade} transition={{ ...fadeTransition, delay: 0.2 + i * 0.05 }}>
              <GlassPanel variant="vip" className="h-full">
                <p className="text-xs uppercase tracking-[0.25em] text-cream/70">{t.n}</p>
                <p className="mt-2 font-display text-2xl text-cream">{t.p}</p>
                <ul className="mt-4 space-y-2 text-sm text-cream/85">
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
