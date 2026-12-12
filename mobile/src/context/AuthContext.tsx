import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { api } from "../api/client";

interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  isVerified?: boolean;
}

interface RegisterData {
  name: string;
  email?: string;
  password: string;
  role: string;
  phone?: string;
  location?: string;
}

interface AuthContextData {
  user: User | null;
  loading: boolean;
  // true só para quem pode sair da conta (Admin, ONG, Governo e Agente)
  canLogout: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
}

const TOKEN_KEY = "@nodjuntaagro:token";
const USER_KEY = "@nodjuntaagro:user";
export const LAST_LOGIN_KEY = "@nodjuntaagro:lastLogin";

// Só estes perfis usam login e podem sair da conta.
// Os outros (agricultor, pescador, comerciante, comprador, artesão,
// transportador) entram uma vez e ficam sempre dentro do app.
const STAFF_ROLES = ["ADMIN", "GOVERNO", "ONG", "AGENTE_DIGITAL"];

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

async function clearStorage() {
  await AsyncStorage.removeItem(TOKEN_KEY);
  await AsyncStorage.removeItem(USER_KEY);
}

async function saveSession(token: string, user: User) {
  await AsyncStorage.setItem(TOKEN_KEY, token);
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  if (user.phone) {
    await AsyncStorage.setItem(
      LAST_LOGIN_KEY,
      JSON.stringify({ phone: user.phone, name: user.name, role: user.role })
    );
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStoredUser() {
      try {
        const storedUser = await AsyncStorage.getItem(USER_KEY);
        const storedToken = await AsyncStorage.getItem(TOKEN_KEY);
        if (storedUser && storedToken) {
          setUser(JSON.parse(storedUser));
        } else {
          await clearStorage();
        }
      } catch (err) {
        await clearStorage();
      } finally {
        setLoading(false);
      }
    }
    loadStoredUser();
  }, []);

  async function login(identifier: string, password: string) {
    const value = identifier.trim();
    const body = value.includes("@") ? { email: value, password } : { phone: value, password };
    const response = await api.post("/api/auth/login", body);
    const { token, user: loggedUser } = response.data;
    await saveSession(token, loggedUser);
    setUser(loggedUser);
  }

  async function register(data: RegisterData) {
    const response = await api.post("/api/auth/register", data);
    const { token, user: newUser } = response.data;
    await saveSession(token, newUser);
    setUser(newUser);
  }

  const canLogout = !!user && STAFF_ROLES.includes(String(user.role));

  async function logout() {
    // Agricultor, pescador, comerciante, comprador, artesão e transportador
    // não saem da conta: não precisam de login.
    if (!canLogout) return;
    await clearStorage();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, canLogout, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
