# 🗄️ Backend SQLite – Sistema de Gestão de RH

Este diretório contém o **backend SQLite** que substitui o `json-server` original.
A API REST é 100% compatível: o frontend Angular não precisa de nenhuma alteração.

---

## 📁 Estrutura

```
backend/
├── server.js        ← Servidor Express + SQLite (substitui json-server)
├── init-db.js       ← Migra db.json → database.sqlite (rodar uma vez)
├── db.json          ← Dados originais (usado só na inicialização)
├── database.sqlite  ← Banco de dados SQLite (gerado pelo init-db.js)
└── package.json
```

---

## 🚀 Configuração (primeira vez)

```bash
cd backend
npm install
node init-db.js   # Cria o database.sqlite a partir do db.json
```

---

## ▶️ Rodar o backend

```bash
node server.js
# ou
npm start
```

O backend sobe em **http://localhost:3000** — mesma porta do json-server.

---

## ▶️ Rodar tudo junto (backend + frontend Angular)

No `package.json` **do projeto raiz** (rh-ambulancia), substitua o script `dev`:

```json
"scripts": {
  "ng":      "ng",
  "start":   "ng serve --port 4200",
  "build":   "ng build",
  "backend": "node backend/server.js",
  "dev":     "concurrently \"npm run backend\" \"npm run start\""
}
```

Depois:
```bash
npm run dev
```

---

## 🔌 API REST – Endpoints

A API espelha exatamente o json-server:

| Método   | URL                        | Descrição                        |
|----------|----------------------------|----------------------------------|
| `GET`    | `/colaboradores`           | Lista todos                      |
| `GET`    | `/colaboradores/:id`       | Busca por ID                     |
| `POST`   | `/colaboradores`           | Cria novo registro               |
| `PUT`    | `/colaboradores/:id`       | Substitui registro completo      |
| `PATCH`  | `/colaboradores/:id`       | Atualiza campos parcialmente     |
| `DELETE` | `/colaboradores/:id`       | Remove registro                  |

Mesmas rotas para: `contratos`, `frequenciasMensais`, `frequenciaConsolidada`,
`ausencias`, `ferias`, `licencasPremio`, `cestasBasicas`, `usuarios`, `configuracoes`.

### Filtros de query suportados

```
GET /colaboradores?setor=Saúde
GET /colaboradores?status=Ativo&cargo=Enfermeira
GET /frequenciasMensais?mes=1&ano=2025
GET /colaboradores?_sort=nomeCompleto&_order=asc
GET /colaboradores?_page=1&_limit=5
```

---

## 🗃️ Tabelas SQLite

| Tabela                  | Campos com JSON serializado        |
|-------------------------|------------------------------------|
| `configuracoes`         | `setores`, `statusColaborador`, `cargos`, `codigosFrequencia` |
| `frequenciasMensais`    | `dias`, `totais`                   |
| Demais tabelas          | Tipos nativos (TEXT, INTEGER, REAL)|

---

## 🔄 Re-popular o banco (reset)

Para voltar aos dados originais do `db.json`:

```bash
rm database.sqlite
node init-db.js
```

---

## ✅ Vantagens sobre json-server

- **Persistência real**: gravação em arquivo binário SQLite, sem risco de corrupção do JSON
- **Desempenho**: consultas SQL nativas, muito mais rápido com muitos registros
- **Sem dependência nativa**: `sql.js` é puro JavaScript (sem compilação C++)
- **Filtragem SQL-ready**: fácil adicionar queries complexas no futuro
- **API 100% compatível**: zero alterações no frontend Angular necessárias
