import { createContext, useEffect, useMemo, useState } from 'react';
import { clearSession, loadSession, saveSession } from '../services/session';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => loadSession());

  useEffect(() => {
    if (session) {
      saveSession(session);
    } else {
      clearSession();
    }
  }, [session]);

  const value = useMemo(() => {
    const user = session?.user ?? null;
    const dashboardUrl = session?.dashboardUrl ?? '/login';

    return {
      user,
      dashboardUrl,
      isAuthenticated: Boolean(user),
      login: (nextUser, nextDashboardUrl) => {
        setSession({ user: nextUser, dashboardUrl: nextDashboardUrl });
      },
      logout: () => setSession(null),
    };
  }, [session]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
