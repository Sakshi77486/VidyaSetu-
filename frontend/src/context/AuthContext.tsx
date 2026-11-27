
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  mobile: string;
  role: 'parent' | 'tutor' | 'admin';
  linkedRegistrationId: string | null;
  createdAt: string;
}

interface SignupInput {
  name: string;
  email: string;
  mobile: string;
  password: string;
  role: 'parent' | 'tutor';
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  adminToken: string | null;

  isAuthenticated: boolean;
  isAdminAuthenticated: boolean;
  isLoading: boolean;

  login: (identifier: string, password: string) => Promise<AuthUser>;
  signup: (input: SignupInput) => Promise<AuthUser>;
  logout: () => Promise<void>;

  updateProfile: (patch: {
    name?: string;
    mobile?: string;
    linkedRegistrationId?: string;
  }) => Promise<AuthUser>;

  changePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<void>;

  getAdminStatus: () => Promise<{
    configured: boolean;
    source: 'env' | 'claimed' | 'unclaimed';
  }>;

  claimAdmin: (password: string) => Promise<void>;
  loginAdmin: (password: string) => Promise<void>;
  logoutAdmin: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const API = '/api';

interface ApiResponse {
  success?: boolean;
  message?: string;
  error?: string;
  user?: Record<string, unknown>;
  csrfToken?: string;
}

function mapUser(raw: Record<string, unknown>): AuthUser {
  const backendRole = String(raw.role ?? '').toUpperCase();

  let role: AuthUser['role'];

  if (backendRole === 'PARENT') {
    role = 'parent';
  } else if (backendRole === 'TUTOR') {
    role = 'tutor';
  } else if (backendRole === 'ADMIN') {
    role = 'admin';
  } else {
    throw new Error('Invalid user role received from server.');
  }

  const id = String(raw.id ?? '');

  if (!id) {
    throw new Error('Invalid user account received from server.');
  }

  return {
    id,
    name: String(raw.name ?? ''),
    email: String(raw.email ?? ''),
    mobile: String(raw.mobile ?? ''),
    role,
    linkedRegistrationId:
      typeof raw.linkedRegistrationId === 'string'
        ? raw.linkedRegistrationId
        : null,
    createdAt: String(raw.createdAt ?? ''),
  };
}

async function readJson<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type') ?? '';

  if (!contentType.includes('application/json')) {
    throw new Error(
      `Server returned an unexpected response (${response.status}).`
    );
  }

  return response.json() as Promise<T>;
}

async function getCsrfToken(): Promise<string> {
  const response = await fetch(`${API}/auth/csrf-token`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      Accept: 'application/json',
    },
  });

  const data = await readJson<ApiResponse>(response);

  if (!response.ok || !data.csrfToken) {
    throw new Error('Unable to initialize security protection.');
  }

  return data.csrfToken;
}

async function apiJson<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const method = (options.method ?? 'GET').toUpperCase();
  const headers = new Headers(options.headers);

  headers.set('Accept', 'application/json');

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrfToken = await getCsrfToken();
    headers.set('x-csrf-token', csrfToken);
  }

  const response = await fetch(`${API}${path}`, {
    ...options,
    method,
    headers,
    credentials: 'include',
  });

  const data = await readJson<T & ApiResponse>(response);

  if (!response.ok) {
    throw new Error(
      data.message ||
        data.error ||
        `Request failed (${response.status})`
    );
  }

  return data;
}

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore the account from the server-side session.
  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const data = await apiJson<ApiResponse & {
          user: Record<string, unknown>;
        }>('/auth/me');

        const restoredUser = mapUser(data.user);

        if (active) {
          setUser(restoredUser);
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  // Normal login for Parent, Tutor and Admin.
  const login = useCallback(
    async (
      identifier: string,
      password: string
    ): Promise<AuthUser> => {
      const data = await apiJson<ApiResponse & {
        user: Record<string, unknown>;
      }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          identifier,
          password,
        }),
      });

      const loggedInUser = mapUser(data.user);

      // Refresh CSRF protection after session creation.
      await getCsrfToken();

      setUser(loggedInUser);

      return loggedInUser;
    },
    []
  );

  // Signup also creates a backend session.
  const signup = useCallback(
    async (input: SignupInput): Promise<AuthUser> => {
      const data = await apiJson<ApiResponse & {
        user: Record<string, unknown>;
      }>('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({
          ...input,
          role: input.role.toUpperCase(),
        }),
      });

      const newUser = mapUser(data.user);

      // Refresh CSRF protection after session creation.
      await getCsrfToken();

      // Set the newly registered account as the current user.
      setUser(newUser);

      return newUser;
    },
    []
  );

  // Logout invalidates the server session.
  const logout = useCallback(async () => {
    try {
      await apiJson<ApiResponse>('/auth/logout', {
        method: 'POST',
      });
    } finally {
      setUser(null);
    }
  }, []);

  // Profile update requires a real backend endpoint.
  const updateProfile = useCallback(
    async (patch: {
      name?: string;
      mobile?: string;
      linkedRegistrationId?: string;
    }): Promise<AuthUser> => {
      const data = await apiJson<ApiResponse & {
        user: Record<string, unknown>;
      }>('/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });

      const updatedUser = mapUser(data.user);

      setUser(updatedUser);

      return updatedUser;
    },
    []
  );

  // Password change requires a real backend endpoint.
  const changePassword = useCallback(
    async (
      currentPassword: string,
      newPassword: string
    ) => {
      await apiJson<ApiResponse>('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });
    },
    []
  );

  // Legacy admin PIN/claim methods remain disabled.
  const getAdminStatus = useCallback(async () => {
    throw new Error(
      'Admin claiming is disabled. Use normal account login.'
    );
  }, []);

  const claimAdmin = useCallback(async (_password: string) => {
    throw new Error(
      'Admin claiming is disabled for security reasons.'
    );
  }, []);

  const loginAdmin = useCallback(async (_password: string) => {
    throw new Error(
      'Use normal email/mobile and password login for Admin.'
    );
  }, []);

  const logoutAdmin = useCallback(async () => {
    await logout();
  }, [logout]);

  const isAuthenticated = Boolean(user);
  const isAdminAuthenticated = user?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,

        // Authentication uses HttpOnly server-side cookies.
        token: null,
        adminToken: null,

        isAuthenticated,
        isAdminAuthenticated,
        isLoading,

        login,
        signup,
        logout,

        updateProfile,
        changePassword,

        getAdminStatus,
        claimAdmin,
        loginAdmin,
        logoutAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used within AuthProvider'
    );
  }

  return context;
}
