import { Suspense, useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { stopPlayback, usePlayback } from '@/hooks/usePlayback';
import { cx } from '@/lib/format';
import { Icon, type IconName } from '@/ui/Icon';
import { ROUTES } from './routes';
import { usePrefs } from './store';
import s from './Layout.module.css';

const NAV: { to: string; label: string; short: string; icon: IconName }[] = [
  { to: ROUTES.harmonicField, label: 'Campo harmônico', short: 'Campo', icon: 'circle' },
  { to: ROUTES.practice, label: 'Prática', short: 'Prática', icon: 'target' },
  { to: ROUTES.chords, label: 'Acordes', short: 'Acordes', icon: 'grid' },
  { to: ROUTES.lessons, label: 'Aulas', short: 'Aulas', icon: 'book' },
  { to: ROUTES.insights, label: 'Insights', short: 'Insights', icon: 'spark' },
];

function Brand() {
  return (
    <span className={s.brand}>
      <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
        <path d="M16 2c6.5 0 12 2.6 12 7.5 0 6.6-6.8 15.7-10 19.4a2.6 2.6 0 0 1-4 0C10.8 25.2 4 16.1 4 9.5 4 4.6 9.5 2 16 2Z" fill="var(--accent)" />
        <path d="M11 10h10M12 14h8M13.5 18h5" stroke="var(--accent-contrast)" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <span>
        Guitar <strong>Assist</strong>
      </span>
    </span>
  );
}

function PreferenceToggles({ compact }: { compact?: boolean }) {
  const theme = usePrefs((st) => st.theme);
  const leftHanded = usePrefs((st) => st.leftHanded);
  const set = usePrefs((st) => st.set);
  return (
    <div className={cx(s.prefs, compact && s.prefsCompact)}>
      <button
        type="button"
        className={s.prefButton}
        aria-pressed={leftHanded}
        onClick={() => set('leftHanded', !leftHanded)}
        title="Inverte diagramas e braço para canhotos"
      >
        <Icon name="hand" size={18} style={leftHanded ? { transform: 'scaleX(-1)' } : undefined} />
        <span className={compact ? 'visually-hidden' : undefined}>{leftHanded ? 'Canhoto' : 'Destro'}</span>
      </button>
      <button
        type="button"
        className={s.prefButton}
        onClick={() => set('theme', theme === 'dark' ? 'light' : 'dark')}
        aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
      >
        <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
        <span className={compact ? 'visually-hidden' : undefined}>{theme === 'dark' ? 'Tema claro' : 'Tema escuro'}</span>
      </button>
    </div>
  );
}

function PageLoader() {
  return (
    <div className={s.loader} role="status">
      <span className={s.loaderBar} />
      <span className="visually-hidden">Carregando…</span>
    </div>
  );
}

export function Layout() {
  const { pathname } = useLocation();
  const { error } = usePlayback();

  // Troca de página: para o áudio e volta ao topo.
  useEffect(() => {
    stopPlayback();
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className={s.shell}>
      <a href="#conteudo" className={s.skip}>
        Pular para o conteúdo
      </a>

      <aside className={s.sidebar}>
        <Brand />
        <nav aria-label="Principal" className={s.sideNav}>
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => cx(s.sideLink, isActive && s.active)}>
              <Icon name={item.icon} />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <PreferenceToggles />
      </aside>

      <header className={s.topbar}>
        <Brand />
        <PreferenceToggles compact />
      </header>

      <main id="conteudo" className={s.main}>
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>

      {error && (
        <div className={s.toast} role="alert">
          {error}
        </div>
      )}

      <nav aria-label="Principal" className={s.tabbar}>
        {NAV.map((item) => (
          <NavLink key={item.to} to={item.to} className={({ isActive }) => cx(s.tab, isActive && s.active)}>
            <Icon name={item.icon} size={22} />
            <span>{item.short}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
