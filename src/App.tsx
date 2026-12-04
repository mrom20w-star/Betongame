import {useCallback, useEffect, useState} from 'react';
import {RedFloatingShapes} from './components/RedFloatingShapes';
import {ToastProvider} from './components/ToastProvider';
import {AdminPage} from './pages/AdminPage';
import {ApplePage} from './pages/ApplePage';
import {SplashScreen} from './pages/SplashScreen';
import {StepsPage} from './pages/StepsPage';
import {TermsPage} from './pages/TermsPage';

type RoutePath = '/' | '/terms' | '/steps' | '/apple' | '/admin';

function normalizeRoute(pathname: string): RoutePath {
  if (
    pathname === '/terms' ||
    pathname === '/steps' ||
    pathname === '/apple' ||
    pathname === '/admin'
  ) {
    return pathname;
  }
  return '/';
}

function AppRouter() {
  const [route, setRoute] = useState<RoutePath>(() =>
    normalizeRoute(typeof window !== 'undefined' ? window.location.pathname : '/'),
  );

  const navigate = useCallback((to: string) => {
    const next = normalizeRoute(to);
    if (typeof window !== 'undefined' && window.location.pathname !== next) {
      window.history.pushState({}, '', next);
      window.scrollTo({top: 0, behavior: 'instant'});
    }
    setRoute(next);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizeRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  if (route === '/terms') return <TermsPage onNavigate={navigate} />;
  if (route === '/steps') return <StepsPage onNavigate={navigate} />;
  if (route === '/apple') return <ApplePage onNavigate={navigate} />;
  if (route === '/admin') return <AdminPage onNavigate={navigate} />;
  return <SplashScreen onNavigate={navigate} />;
}

export default function App() {
  return (
    <ToastProvider>
      <RedFloatingShapes />
      <AppRouter />
    </ToastProvider>
  );
}
