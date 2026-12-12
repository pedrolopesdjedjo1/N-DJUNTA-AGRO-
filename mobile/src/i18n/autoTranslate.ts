import { Alert, Text, TextInput } from "react-native";
import type { Lang } from "./translations";
import { WORDS_1 } from "./words1";
import { WORDS_2 } from "./words2";
import { WORDS_3 } from "./words3";
import { WORDS_4 } from "./words4";

// [Português, English, Français]
// Os textos estão nos arquivos words1.ts a words4.ts.
// Para traduzir mais textos, acrescente linhas num deles.
const WORDS: [string, string, string][] = [...WORDS_1, ...WORDS_2, ...WORDS_3, ...WORDS_4];

// Textos com uma parte fixa no início e um valor que muda (ex.: nome da região)
// [início em Português, início em English, início em Français]
const PREFIXES: [string, string, string][] = [
  ["Entregas em ", "Deliveries in ", "Livraisons à "],
  ["colhido em ", "harvested on ", "récolté le "],
  ["Denúncias (", "Reports (", "Signalements ("],
  ["Encomendas (hoje ", "Orders (today ", "Commandes (aujourd'hui "],
  ["Tarefas pendentes (", "Pending tasks (", "Tâches en attente ("],
];

type Entry = { en: string; fr: string };
const MAP: Record<string, Entry> = {};
WORDS.forEach(([pt, en, fr]) => {
  MAP[pt.trim().toLowerCase()] = { en, fr };
});

let current: Lang = "pt";

export function setCurrentLang(lang: Lang) {
  current = lang;
}

function lookup(s: string): string | null {
  const e = MAP[s.trim().toLowerCase()];
  if (!e) return null;
  return current === "en" ? e.en : current === "fr" ? e.fr : null;
}

const KEEP = /[A-Za-zÀ-ÿ0-9]/;

// Detetor: escreve no terminal do Expo os textos que ainda não têm tradução
const FALTA = new Set<string>();
function reportar(s: string) {
  try {
    if (
      typeof __DEV__ !== "undefined" &&
      __DEV__ &&
      s.length < 220 &&
      /[A-Za-zÀ-ÿ]{3,}/.test(s) &&
      !FALTA.has(s)
    ) {
      FALTA.add(s);
      console.log("[FALTA] " + s);
    }
  } catch (e) {
    // ignora
  }
}

export function tr(s: any): any {
  if (typeof s !== "string" || current === "pt" || s.trim() === "") return s;

  // 1. Texto completo
  const full = lookup(s);
  if (full) {
    // mantém os espaços do início e do fim (ex.: " pedido(s) novo(s)...")
    const lead = (s.match(/^\s*/) || [""])[0];
    const trail = (s.match(/\s*$/) || [""])[0];
    return lead + full + trail;
  }

  // 2. Sem símbolos/emojis no início e sem pontuação no fim
  let a = 0;
  while (a < s.length && !KEEP.test(s[a])) a++;
  let b = s.length;
  while (b > a && /[\s:.!?…,·]/.test(s[b - 1])) b--;
  const core = s.slice(a, b);
  if (core) {
    const t = lookup(core);
    if (t) return s.slice(0, a) + t + s.slice(b);
  }

  // 3. "Rótulo: valor" e "Olá, Nome"
  for (const sep of [": ", ", "]) {
    const i = s.indexOf(sep);
    if (i > 0) {
      const left = s.slice(0, i);
      const right = s.slice(i + sep.length);
      const tl = lookup(left);
      if (tl) {
        const trr = lookup(right);
        return tl + sep + (trr ?? right);
      }
    }
  }

  // 4. Início fixo + valor variável (ex.: "Entregas em Bissau")
  // (ignora emojis e símbolos no início, ex.: "📍 Entregas em Bissau")
  const rest = s.slice(a);
  const lowerRest = rest.toLowerCase();
  for (const [p, e, f] of PREFIXES) {
    if (lowerRest.startsWith(p.toLowerCase())) {
      return s.slice(0, a) + (current === "en" ? e : f) + rest.slice(p.length);
    }
  }

  reportar(s);
  return s;
}

function mapChildren(ch: any): any {
  if (typeof ch === "string") return tr(ch);
  if (Array.isArray(ch)) return ch.map(mapChildren);
  return ch;
}

function patchRender(Comp: any, fn: (props: any) => any) {
  try {
    if (!Comp || typeof Comp.render !== "function" || Comp.__nodjuntaPatched) return;
    const orig = Comp.render;
    Comp.render = function (props: any, ref: any) {
      let next = props;
      try {
        if (current !== "pt") next = fn(props);
      } catch (e) {
        next = props;
      }
      return orig.call(this, next, ref);
    };
    Comp.__nodjuntaPatched = true;
  } catch (e) {
    // se o componente não puder ser alterado, a app continua normal
  }
}

let installed = false;

export function installAutoTranslate() {
  if (installed) return;
  installed = true;

  patchRender(Text, (p) => (p && p.children !== undefined ? { ...p, children: mapChildren(p.children) } : p));

  patchRender(TextInput, (p) =>
    p && typeof p.placeholder === "string" ? { ...p, placeholder: tr(p.placeholder) } : p
  );

  try {
    const origAlert = Alert.alert;
    (Alert as any).alert = (title: any, message?: any, buttons?: any[], options?: any) =>
      origAlert.call(
        Alert,
        tr(title),
        tr(message),
        Array.isArray(buttons)
          ? buttons.map((b) => (b && typeof b.text === "string" ? { ...b, text: tr(b.text) } : b))
          : buttons,
        options
      );
  } catch (e) {
    // ignora
  }
}

installAutoTranslate();
