import { AnimatePresence } from 'framer-motion'
import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { PageTransition } from '@/components/ui/PageTransition'
import { useAuthStore } from '@/store/authStore'

const LandingPage = lazy(() =>
  import('@/pages/LandingPage').then((m) => ({ default: m.LandingPage })),
)
const QuizPage = lazy(() => import('@/pages/QuizPage').then((m) => ({ default: m.QuizPage })))
const ResultsPage = lazy(() =>
  import('@/pages/ResultsPage').then((m) => ({ default: m.ResultsPage })),
)
const DashboardPage = lazy(() =>
  import('@/pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
)
const AuthPage = lazy(() => import('@/pages/AuthPage').then((m) => ({ default: m.AuthPage })))
const BlogIndexPage = lazy(() =>
  import('@/pages/BlogIndexPage').then((m) => ({ default: m.BlogIndexPage })),
)
const BlogArticlePage = lazy(() =>
  import('@/pages/BlogArticlePage').then((m) => ({ default: m.BlogArticlePage })),
)

function RouteFallback() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-taupe-muted">
      <span className="size-8 animate-spin rounded-full border-2 border-white/50 border-t-accent-rose" />
      <span className="text-sm tracking-wide">Загрузка…</span>
    </div>
  )
}

function AnimatedRoutes() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <PageTransition>
              <Suspense fallback={<RouteFallback />}>
                <LandingPage />
              </Suspense>
            </PageTransition>
          }
        />
        <Route
          path="/quiz"
          element={
            <PageTransition>
              <Suspense fallback={<RouteFallback />}>
                <QuizPage />
              </Suspense>
            </PageTransition>
          }
        />
        <Route
          path="/results"
          element={
            <PageTransition>
              <Suspense fallback={<RouteFallback />}>
                <ResultsPage />
              </Suspense>
            </PageTransition>
          }
        />
        <Route
          path="/dashboard"
          element={
            <PageTransition>
              <Suspense fallback={<RouteFallback />}>
                <DashboardPage />
              </Suspense>
            </PageTransition>
          }
        />
        <Route
          path="/auth"
          element={
            <PageTransition>
              <Suspense fallback={<RouteFallback />}>
                <AuthPage />
              </Suspense>
            </PageTransition>
          }
        />
        <Route
          path="/blog"
          element={
            <PageTransition>
              <Suspense fallback={<RouteFallback />}>
                <BlogIndexPage />
              </Suspense>
            </PageTransition>
          }
        />
        <Route
          path="/blog/:slug"
          element={
            <PageTransition>
              <Suspense fallback={<RouteFallback />}>
                <BlogArticlePage />
              </Suspense>
            </PageTransition>
          }
        />
        <Route
          path="*"
          element={
            <PageTransition>
              <div className="py-24 text-center text-taupe/60">
                Страница не найдена.{' '}
                <a className="text-accent-rose underline underline-offset-4" href="/">
                  На главную
                </a>
              </div>
            </PageTransition>
          }
        />
      </Routes>
    </AnimatePresence>
  )
}

export default function App() {
  const init = useAuthStore((s) => s.init)
  const teardownAuthListener = useAuthStore((s) => s.teardownAuthListener)

  useEffect(() => {
    void init()
    return () => teardownAuthListener()
  }, [init, teardownAuthListener])

  return (
    <AppShell>
      <AnimatedRoutes />
    </AppShell>
  )
}
