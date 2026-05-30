# Como rodar a aplicação com o novo backend SQLite

## 1. Instalar dependências do backend (primeira vez)
```bash
cd backend
npm install
```

## 2. Inicializar o banco (primeira vez ou para resetar dados)
```bash
cd backend
node init-db.js
```

## 3. Rodar tudo junto

No `package.json` **do projeto rh-ambulancia** (raiz), substitua a seção `scripts`:

```json
"scripts": {
  "ng":      "ng",
  "start":   "ng serve --port 4200",
  "build":   "ng build",
  "backend": "node backend/server.js",
  "dev":     "concurrently \"npm run backend\" \"npm run start\""
}
```

Depois execute:
```bash
npm run dev
```

- **Frontend**: http://localhost:4200  
- **Backend SQLite**: http://localhost:3000

> O `json-server` e o arquivo `db.json` na raiz do projeto não são mais necessários.
> A dependência `json-server` pode ser removida do `package.json` raiz.
