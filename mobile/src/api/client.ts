import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

// true = testar no backend do Replit | false = backend do Render
const USAR_REPLIT = false;

const URL_REPLIT = "https://aba4715b-2f52-4e03-b568-aad91a4c17e5-00-199qlldzofq5s.kirk.replit.dev:3000";
const URL_RENDER = "https://n-djunta-agro.onrender.com";

const API_URL = USAR_REPLIT ? URL_REPLIT : URL_RENDER;

export const api = axios.create({
  baseURL: API_URL,
  timeout: 60000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem("@nodjuntaagro:token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
