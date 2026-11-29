{
  "name": "nodjuntaagro-gb-backend",
  "version": "1.0.0",
  "private": true,
  "main": "dist/server.js",
  "engines": {
    "node": ">=20"
  },
  "scripts": {
    "postinstall": "prisma generate",
    "prisma:generate": "prisma generate",
    "dev": "npm run prisma:generate && ts-node-dev --transpile-only --respawn -r ./enumsShim.js src/server.ts",
    "build": "npm run prisma:generate && node build.js",
    "build:check": "tsc --noEmit",
    "start": "node --max-old-space-size=400 -r ./enumsShim.js dist/server.js",
    "typecheck": "tsc --noEmit",
    "prisma:studio": "prisma studio"
  },
  "dependencies": {
    "@prisma/client": "^5.22.0",
    "@types/bcryptjs": "^2.4.6",
    "@types/express": "^4.17.25",
    "@types/jsonwebtoken": "^9.0.10",
    "@types/node": "^20.19.43",
    "bcryptjs": "^2.4.3",
    "dotenv": "^16.6.1",
    "express": "^4.22.3",
    "jsonwebtoken": "^9.0.3",
    "prisma": "^5.22.0",
    "typescript": "^5.9.3"
  },
  "devDependencies": {
    "ts-node-dev": "^2.0.0"
  }
}
