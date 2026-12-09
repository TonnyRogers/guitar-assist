import { lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { Layout } from './Layout';
import { lessonLink, ROUTES } from './routes';
import { usePrefs } from './store';

// Cada funcionalidade é um chunk separado, carregado sob demanda.
const HarmonicFieldPage = lazy(() => import('@/features/harmonic-field/HarmonicFieldPage'));
const PracticePage = lazy(() => import('@/features/practice/PracticePage'));
const ChordExplorerPage = lazy(() => import('@/features/chord-explorer/ChordExplorerPage'));
const InsightsPage = lazy(() => import('@/features/insights/InsightsPage'));
const LessonsPage = lazy(() => import('@/features/lessons/LessonsPage'));
const LessonPage = lazy(() => import('@/features/lessons/LessonPage'));

/** Links antigos (/insights/aulas/:slug) continuam funcionando. */
function LegacyLessonRedirect() {
  const { slug = '' } = useParams();
  return <Navigate to={lessonLink(slug)} replace />;
}

function useThemeSync() {
  const theme = usePrefs((s) => s.theme);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f6f3ec' : '#0d0e11');
  }, [theme]);
}

export function App() {
  useThemeSync();
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Navigate to={ROUTES.harmonicField} replace />} />
          <Route path={ROUTES.harmonicField} element={<HarmonicFieldPage />} />
          <Route path={ROUTES.practice} element={<PracticePage />} />
          <Route path={ROUTES.chords} element={<ChordExplorerPage />} />
          <Route path={ROUTES.lessons} element={<LessonsPage />} />
          <Route path={ROUTES.lesson} element={<LessonPage />} />
          <Route path={ROUTES.legacyLesson} element={<LegacyLessonRedirect />} />
          <Route path={ROUTES.insights} element={<InsightsPage />} />
          <Route path="*" element={<Navigate to={ROUTES.harmonicField} replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
