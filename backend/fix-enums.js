const fs = require("fs");
const path = require("path");

const ENUMS = [
  "OrderStatus", "DeliveryStatus", "TicketStatus", "TicketKind", "SosStatus",
  "SosKind", "PromotionKind", "EventKind", "LearningCategory", "CommunityPostKind",
];

function walk(d) {
  return fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) return walk(p);
    return p.endsWith(".ts") ? [p] : [];
  });
}

const root = path.join(__dirname, "src");
const alvo = path.join(root, "lib", "enums");
let alterados = 0;

for (const f of walk(root)) {
  if (f === alvo + ".ts") continue;
  let s = fs.readFileSync(f, "utf8");
  let mexeu = false;
  s = s.replace(/import\s*\{([^}]*)\}\s*from\s*["']@prisma\/client["'];?/g, (m, nomes) => {
    const lista = nomes.split(",").map((x) => x.trim()).filter(Boolean);
    const enums = lista.filter((n) => ENUMS.includes(n.split(/\s+as\s+/)[0]));
    if (!enums.length) return m;
    mexeu = true;
    const resto = lista.filter((n) => !enums.includes(n));
    let rel = path.relative(path.dirname(f), alvo).split(path.sep).join("/");
    if (!rel.startsWith(".")) rel = "./" + rel;
    let out = "";
    if (resto.length) out += `import { ${resto.join(", ")} } from "@prisma/client";\n`;
    out += `import { ${enums.join(", ")} } from "${rel}";`;
    return out;
  });
  if (mexeu) {
    fs.writeFileSync(f, s);
    alterados++;
    console.log("ok", path.relative(__dirname, f));
  }
}
console.log("arquivos alterados:", alterados);
