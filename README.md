# 🚑 Sistema Integrado de Gestão de RH – Central de Ambulância

Sistema completo de RH desenvolvido com Angular 17+, Angular Material, ng2-charts e json-server.

---

## 📋 PRÉ-REQUISITOS

| Ferramenta | Versão mínima | Como verificar         |
|------------|---------------|------------------------|
| Node.js    | 18+           | `node --version`       |
| npm        | 9+            | `npm --version`        |
| Angular CLI| 17+           | `ng version`           |

---

## 🚀 PASSO A PASSO COMPLETO

### PASSO 1 – Instalar o Angular CLI globalmente

```bash
npm install -g @angular/cli@17
```

Verifique:
```bash
ng version
```

---

### PASSO 2 – Criar o projeto Angular

```bash
ng new rh-ambulancia \
  --standalone \
  --routing \
  --style=css \
  --skip-tests \
  --package-manager=npm

cd rh-ambulancia
```

> Responda **Yes** para todas as perguntas opcionais.

---

### PASSO 3 – Instalar as dependências

```bash
# Angular Material (escolha Indigo/Pink, Yes animations, Yes typography)
ng add @angular/material

# Gráficos
npm install ng2-charts chart.js

# Backend fake + rodar dois processos juntos
npm install --save-dev json-server concurrently
```

---

### PASSO 4 – Copiar os arquivos do projeto

Copie TODOS os arquivos gerados para suas respectivas pastas:

```
rh-ambulancia/
├── db.json                          ← raiz do projeto
├── src/
│   ├── index.html                   ← substituir
│   ├── main.ts                      ← substituir
│   ├── styles.css                   ← substituir
│   └── app/
│       ├── app.component.ts         ← substituir
│       ├── app.config.ts            ← substituir
│       ├── app.routes.ts            ← substituir
│       ├── core/
│       │   ├── models/
│       │   │   └── index.ts
│       │   └── services/
│       │       └── api.service.ts
│       └── features/
│           ├── dashboard/
│           │   └── dashboard.component.ts
│           ├── colaboradores/
│           │   └── colaboradores.component.ts
│           ├── contratos/
│           │   └── contratos.component.ts
│           ├── frequencia/
│           │   └── frequencia.component.ts
│           ├── frequencia-consolidada/
│           │   └── frequencia-consolidada.component.ts
│           ├── ausencias/
│           │   └── ausencias.component.ts
│           ├── ferias/
│           │   └── ferias.component.ts
│           ├── licenca-premio/
│           │   └── licenca-premio.component.ts
│           ├── cesta-basica/
│           │   └── cesta-basica.component.ts
│           └── configuracoes/
│               └── configuracoes.component.ts
```

---

### PASSO 5 – Configurar o package.json

Abra o `package.json` e adicione/substitua a seção `scripts`:

```json
"scripts": {
  "ng": "ng",
  "start": "ng serve --port 4200",
  "build": "ng build",
  "backend": "npx json-server --watch db.json --port 3000 --host 0.0.0.0",
  "dev": "concurrently \"npm run backend\" \"npm run start\""
}
```

---

### PASSO 6 – Configurar o angular.json

No arquivo `angular.json`, localize a seção `"styles"` dentro de `"build" > "options"` e substitua por:

```json
"styles": [
  "@angular/material/prebuilt-themes/indigo-pink.css",
  "src/styles.css"
]
```

---

### PASSO 7 – Configurar o app.config.ts

Certifique-se que o arquivo `src/app/app.config.ts` contém:

```typescript
import { ApplicationConfig, LOCALE_ID } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { routes } from './app.routes';
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';

registerLocaleData(localePt);

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(),
    provideAnimations(),
    { provide: LOCALE_ID, useValue: 'pt-BR' }
  ]
};
```

---

### PASSO 8 – Rodar a aplicação

**Opção A – Rodar tudo junto (recomendado):**
```bash
npm run dev
```

**Opção B – Em dois terminais separados:**

Terminal 1 (backend):
```bash
npm run backend
# ou
npx json-server --watch db.json --port 3000
```

Terminal 2 (frontend):
```bash
npm run start
# ou
ng serve --port 4200
```

---

### PASSO 9 – Acessar o sistema

Abra o navegador em: **http://localhost:4200**

O backend estará disponível em: **http://localhost:3000**

---

## 🎨 MÓDULOS DISPONÍVEIS

| Rota | Módulo |
|------|--------|
| `/dashboard` | Dashboard com KPIs, gráficos e alertas |
| `/colaboradores` | CRUD completo de colaboradores |
| `/contratos` | Gestão de contratos com alerta de vencimento |
| `/frequencia/janeiro` ... `/frequencia/dezembro` | Escala mensal editável por célula |
| `/frequencia-consolidada` | Totais anuais por colaborador |
| `/ausencias` | Registro e aprovação de ausências |
| `/ferias` | Controle de férias com progresso visual |
| `/licenca-premio` | Quinquênios e licença-prêmio |
| `/cesta-basica` | Entrega mensal de cesta básica |
| `/configuracoes` | Parâmetros, setores, cargos e status |

---

## 🎨 PALETA DE CORES

| Variável CSS | Cor | Uso |
|---|---|---|
| `--color-primary` | #2D5A1B | Verde escuro – botões, títulos |
| `--color-accent` | #B8860B | Amarelo queimado – destaques |
| `--color-teal` | #1B5C5A | Azul-esverdeado – gradiente |
| `--color-warning` | #C97A1A | Laranja – alertas médios |
| `--color-danger` | #C0392B | Vermelho – alertas críticos |
| `--gradient-main` | B8860B→2D5A1B→1B5C5A | Header e sidebar |

---

## 🔧 ESTRUTURA DE ENDPOINTS (json-server)

| Endpoint | Descrição |
|---|---|
| `GET/POST /colaboradores` | Cadastro de colaboradores |
| `GET/PUT/DELETE /colaboradores/:id` | CRUD individual |
| `GET/POST /contratos` | Gestão de contratos |
| `GET /frequenciasMensais?mes=1&ano=2025` | Frequência por mês |
| `PUT /frequenciasMensais/:id` | Atualizar célula de frequência |
| `GET /frequenciaConsolidada` | Consolidado anual |
| `GET/POST /ausencias` | Registro de ausências |
| `GET/POST /ferias` | Controle de férias |
| `GET/POST /licencasPremio` | Licença prêmio |
| `GET/POST /cestasBasicas` | Cesta básica |
| `GET/PUT /configuracoes` | Parâmetros do sistema |

---

## ⚠️ SOLUÇÃO DE PROBLEMAS

### Erro: "Cannot find module ng2-charts"
```bash
npm install ng2-charts chart.js --save
```

### Erro: "provideAnimations not found"
```bash
npm install @angular/animations --save
```

### Erro: "CORS" ao acessar a API
Adicione `--cors` ao comando json-server:
```bash
npx json-server --watch db.json --port 3000 --cors
```

### Erro: "Port 3000 already in use"
```bash
# Linux/Mac
kill -9 $(lsof -ti:3000)

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Erro de compilação TypeScript "strict"
No `tsconfig.json`, se necessário, adicione:
```json
"compilerOptions": {
  "strict": false
}
```

---

## 📊 DADOS INICIAIS (db.json)

O arquivo `db.json` já contém:
- ✅ **10 colaboradores** (exatamente como na planilha)
- ✅ **10 contratos** (com Fernanda Rodrigues marcada para vencer em 25 dias)
- ✅ **Frequência de Janeiro 2025** – 10 colaboradores, dados completos
- ✅ **Frequência de Fevereiro 2025** – 10 colaboradores, dados completos
- ✅ **8 registros de ausências**
- ✅ **8 registros de férias**
- ✅ **5 registros de licença prêmio** (2 com status "Disponível")
- ✅ **8 registros de cesta básica**
- ✅ **Configurações** com parâmetros padrão da planilha

---

## 🔄 FLUXO DE DADOS

```
db.json (json-server :3000)
       ↓ HTTP REST
api.service.ts (Angular HttpClient)
       ↓ Observable<T>
Componentes de Feature
       ↓ Template
Angular Material UI (mat-table, mat-dialog, etc.)
       ↓
Usuário Final (http://localhost:4200)
```
