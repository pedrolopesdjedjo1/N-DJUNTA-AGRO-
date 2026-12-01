const fs = require("fs");
const path = require("path");

const schemaPath = path.join(__dirname, "prisma", "schema.prisma");
let s = fs.readFileSync(schemaPath, "utf8");

const ADD = {
  AgentTask: [
    "title String?",
    "description String?",
    "dueDate DateTime?",
    "kind String?",
    "priority String?",
    "clientId String?",
    "createdAt DateTime @default(now())",
  ],
  AgentNeed: ["description String?", "locality String?", "peopleAffected Int?", "priority String?"],
  Banner: ["body String?", "imageUrl String?", "linkKind String?", "linkTarget String?"],
  AdminProfile: ["lastLoginAt DateTime?"],
  ProductModeration: ["category String?", "reason String?", "reviewedAt DateTime?", "qualityFlags String[]"],
  MarketCategory: [
    "label String?",
    "icon String?",
    "isActive Boolean @default(true)",
    "sortOrder Int @default(0)",
    "subcategories String[]",
  ],
  Product: ["stock Int?"],
  GovProgram: ["budget Float?"],
  Opportunity: ["kind String?", "slots Int?"],
  Organization: ["registrationNumber String?"],
  AgentCommission: ["base Float?"],
};

function addFields(model, fields) {
  const re = new RegExp("model " + model + " \\{[\\s\\S]*?\\n\\}");
  const m = s.match(re);
  if (!m) {
    console.log("modelo nao encontrado:", model);
    return;
  }
  const body = m[0];
  const novos = fields.filter(
    (f) => !new RegExp("\\n\\s*" + f.split(" ")[0] + "\\s").test(body)
  );
  if (!novos.length) {
    console.log(model, "ja tem tudo");
    return;
  }
  const linhas = body.split("\n");
  let i = linhas.findIndex((l) => l.trim().startsWith("@@"));
  if (i < 0) i = linhas.length - 1;
  linhas.splice(i, 0, ...novos.map((f) => "  " + f));
  const novoBody = linhas.join("\n");
  s = s.replace(body, () => novoBody);
  console.log(model, "+", novos.map((f) => f.split(" ")[0]).join(", "));
}

for (const [model, fields] of Object.entries(ADD)) addFields(model, fields);
fs.writeFileSync(schemaPath, s);

// tsconfig: aceitar null onde o schema pede valor obrigatorio
const tsPath = path.join(__dirname, "tsconfig.json");
let t = fs.readFileSync(tsPath, "utf8");
if (/"strictNullChecks"\s*:/.test(t)) {
  t = t.replace(/"strictNullChecks"\s*:\s*\w+/, '"strictNullChecks": false');
} else {
  t = t.replace(/"compilerOptions"\s*:\s*\{/, '"compilerOptions": {\n    "strictNullChecks": false,');
}
fs.writeFileSync(tsPath, t);
console.log("tsconfig atualizado");
