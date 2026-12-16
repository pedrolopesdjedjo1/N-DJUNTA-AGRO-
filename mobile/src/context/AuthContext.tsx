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
  // true para quem tem sessão iniciada: todos podem sair da conta
  canLogout: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
}

const TOKEN_KEY = "@nodjuntaagro:token";
const USER_KEY = "@nodjuntaagro:user";
export const LAST_LOGIN_KEY = "@nodjuntaagro:lastLogin";

// Estes perfis podem ter senha com letras: não guardamos o e-mail
// deles como "último acesso" (o Login pediria só números).
const STAFF_ROLES = ["ADMIN", "GOVERNO", "ONG", "AGENTE_DIGITAL"];

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

async function clearStorage() {
  await AsyncStorage.removeItem(TOKEN_KEY);
  await AsyncStorage.removeItem(USER_KEY);
}

async function saveSession(token: string, user: User) {
  await AsyncStorage.setItem(TOKEN_KEY, token);
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));

  // Último acesso: número; ou e-mail (só para quem entrou apenas por e-mail
  // e não é perfil de equipa)
  const lastId =
    user.phone ||
    (!STAFF_ROLES.includes(String(user.role)) && user.email ? user.email : "");

  if (lastId) {
    await AsyncStorage.setItem(
      LAST_LOGIN_KEY,
      JSON.stringify({ phone: lastId, name: user.name, role: user.role })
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

  // Todos os perfis podem sair da conta e voltar ao Login
  const canLogout = !!user;

  async function logout() {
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
