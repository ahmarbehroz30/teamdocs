import { useCallback, useEffect, useRef, useState } from 'react';
import { listUsers } from './lib/api';
import type { ToastItem, ToastTone, User } from './lib/types';
import { Toast } from './components/Toast';
import { TopBar } from './components/TopBar';
import { Dashboard } from './screens/Dashboard';
import { DocPage } from './screens/DocPage';
import { Login } from './screens/Login';
import { NotFound } from './screens/NotFound';

type Route =
  | { name: 'dashboard' }
  | { name: 'login' }
  | { name: 'doc'; id: string }
  | { name: 'not-found' };

const SESSION_USER_KEY = 'teamdocs_active_user_id';

function parseHashRoute(hash: string): Route {
  const cleaned = hash.replace(/^#/, '') || '/';
  if (cleaned === '/' || cleaned === '') {
    return { name: 'dashboard' };
  }
  if (cleaned === '/login') {
    return { name: 'login' };
  }
  const docMatch = cleaned.match(/^\/docs\/([^/]+)$/);
  if (docMatch) {
    return { name: 'doc', id: decodeURIComponent(docMatch[1]) };
  }
  return { name: 'not-found' };
}

function navigateHash(path: string): void {
  const target = `#${path}`;
  if (window.location.hash !== target) {
    window.location.hash = path;
  }
}

function readStoredUserId(): string | null {
  try {
    return window.sessionStorage.getItem(SESSION_USER_KEY);
  } catch {
    return null;
  }
}

function writeStoredUserId(userId: string | null): void {
  try {
    if (userId) {
      window.sessionStorage.setItem(SESSION_USER_KEY, userId);
    } else {
      window.sessionStorage.removeItem(SESSION_USER_KEY);
    }
  } catch {
    // Ignore storage failures in restricted contexts.
  }
}

export default function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [activeUserId, setActiveUserId] = useState<string | null>(() => readStoredUserId());
  const [route, setRoute] = useState<Route>(() => parseHashRoute(window.location.hash));
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastSeqRef = useRef(0);
  const toastTimersRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    let cancelled = false;
    void listUsers().then((list) => {
      if (cancelled) return;
      setUsers(list);
      setUsersLoading(false);
      setActiveUserId((prev) => {
        if (prev && !list.some((u) => u.id === prev)) {
          writeStoredUserId(null);
          return null;
        }
        return prev;
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  const dismissToast = useCallback((id: string) => {
    const timerId = toastTimersRef.current.get(id);
    if (timerId !== undefined) {
      window.clearTimeout(timerId);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (message: string, tone: ToastTone = 'default') => {
      const id = `toast_${++toastSeqRef.current}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
      const timerId = window.setTimeout(() => {
        dismissToast(id);
      }, tone === 'danger' ? 4500 : 3200);
      toastTimersRef.current.set(id, timerId);
    },
    [dismissToast]
  );

  const handleSelectUser = useCallback(
    (userId: string) => {
      setActiveUserId(userId);
      writeStoredUserId(userId);
      if (route.name === 'login' || window.location.hash === '' || window.location.hash === '#/login') {
        navigateHash('/');
        setRoute({ name: 'dashboard' });
      }
    },
    [route.name]
  );

  const handleSwitchUser = useCallback(
    (userId: string) => {
      const target = users.find((u) => u.id === userId);
      setActiveUserId(userId);
      writeStoredUserId(userId);
      if (target) {
        notify(`Switched account to ${target.name}.`, 'default');
      }
    },
    [users, notify]
  );

  const handleSignOut = useCallback(() => {
    setActiveUserId(null);
    writeStoredUserId(null);
    navigateHash('/login');
    setRoute({ name: 'login' });
  }, []);

  const handleOpenDoc = useCallback((id: string) => {
    navigateHash(`/docs/${encodeURIComponent(id)}`);
    setRoute({ name: 'doc', id });
  }, []);

  const handleGoHome = useCallback(() => {
    navigateHash('/');
    setRoute({ name: 'dashboard' });
  }, []);

  const currentUser = activeUserId ? users.find((u) => u.id === activeUserId) ?? null : null;

  if (!currentUser || route.name === 'login') {
    return (
      <>
        <Login
          users={users}
          loading={usersLoading}
          onSelectUser={handleSelectUser}
        />
        <Toast toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <TopBar
        currentUser={currentUser}
        users={users}
        onSwitchUser={handleSwitchUser}
        onSignOut={handleSignOut}
        onLogoClick={handleGoHome}
      />

      {route.name === 'dashboard' && (
        <Dashboard
          currentUser={currentUser}
          onOpenDoc={handleOpenDoc}
          onNotify={notify}
        />
      )}

      {route.name === 'doc' && (
        <DocPage
          docId={route.id}
          currentUser={currentUser}
          onBack={handleGoHome}
          onNotify={notify}
        />
      )}

      {route.name === 'not-found' && <NotFound onBack={handleGoHome} />}

      <Toast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
