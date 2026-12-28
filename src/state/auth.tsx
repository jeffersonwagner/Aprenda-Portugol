import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { translateAuthError } from "../lib/authErrors";
import { isCloudSyncEnabled, neon } from "../lib/neon";

export interface User {
  id: string;
  email: string;
}

const NOT_CONFIGURED = "A sincronização na nuvem não está configurada neste app.";

/** Só o que o app usa, para que renovar a sessão não pareça uma troca de usuário. */
function toUser(user: { id: string; email?: string } | null | undefined): User | null {
  return user ? { id: user.id, email: user.email ?? "" } : null;
}

function sameUser(next: User | null) {
  return (current: User | null) => (current?.id === next?.id && current?.email === next?.email ? current : next);
}

interface AuthResult {
  error: string | null;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  cloudEnabled: boolean;
  signUp: (email: string, password: string) => Promise<AuthResult>;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<AuthResult>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(isCloudSyncEnabled);

  useEffect(() => {
    if (!neon) return;
    // Avisa a sessão inicial e o que acontecer em outras abas; login e logout desta aba
    // não geram aviso, por isso signUp, signIn e signOut atualizam o usuário diretamente.
    const { data } = neon.auth.onAuthStateChange((_event, session) => {
      setUser(sameUser(toUser(session?.user)));
      setLoading(false);
    });
    // Se o servidor não responder, o app abre em modo visitante e muda para a conta quando der
    const timeout = setTimeout(() => setLoading(false), 5000);
    return () => {
      clearTimeout(timeout);
      data.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(() => {
    async function enter(method: "signUp" | "signInWithPassword", email: string, password: string) {
      if (!neon) return { error: NOT_CONFIGURED };
      try {
        const { data, error } = await neon.auth[method]({ email, password });
        if (error) return { error: translateAuthError(error) };
        setUser(sameUser(toUser(data.user)));
        return { error: null };
      } catch (error) {
        return { error: translateAuthError(error as Error) };
      }
    }

    return {
      user,
      loading,
      cloudEnabled: isCloudSyncEnabled,
      signUp: (email, password) => enter("signUp", email, password),
      signIn: (email, password) => enter("signInWithPassword", email, password),
      async signOut() {
        if (!neon) return { error: NOT_CONFIGURED };
        try {
          const { error } = await neon.auth.signOut();
          if (error) return { error: translateAuthError(error) };
          setUser(null);
          return { error: null };
        } catch (error) {
          return { error: translateAuthError(error as Error) };
        }
      },
    };
  }, [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de AuthProvider");
  return ctx;
}
