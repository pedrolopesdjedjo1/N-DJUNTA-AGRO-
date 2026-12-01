import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

// true = testar no backend do Replit | false = backend do Render
const USAR_REPLIT = true;

const URL_REPLIT = "https://e86c6159-a2e4-46b7-a26a-9bb77aa6ce2c-00-3jz2qyno8f1v7.kirk.replit.dev";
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
