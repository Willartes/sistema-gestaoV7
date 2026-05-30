/**
 * server.js  –  Backend SQLite para o Sistema de Gestão de RH
 *
 * Substitui completamente o json-server mantendo a mesma API REST.
 * Roda na porta 3000 (mesma que o json-server usava).
 *
 * Endpoints espelhados do json-server:
 *   GET    /recurso
 *   GET    /recurso/:id
 *   POST   /recurso
 *   PUT    /recurso/:id
 *   PATCH  /recurso/:id
 *   DELETE /recurso/:id
 *
 * Filtros de query suportados: ?campo=valor&campo2=valor2
 * Paginação: ?_page=1&_limit=10
 * Ordenação: ?_sort=campo&_order=asc|desc
 */

const express = require('express');
const cors    = require('cors');
const fs      = require('fs');
const path    = require('path');
const initSqlJs = require('./node_modules/sql.js');

const PORT    = 3000;
const DB_PATH = path.join(__dirname, 'database.sqlite');

// ── Campos que armazenam JSON serializado ─────────────────────────────────────
const JSON_FIELDS = {
  configuracoes:          ['setores', 'statusColaborador', 'cargos', 'codigosFrequencia'],
  frequenciasMensais:     ['dias', 'totais'],
  cestasBasicas:          [],   // recebeu é boolean → número
};

const BOOL_FIELDS = {
  cestasBasicas: ['recebeu'],
  usuarios:      ['ativo'],
};

// ── Tabelas suportadas ────────────────────────────────────────────────────────
const TABLES = [
  'configuracoes',
  'colaboradores',
  'contratos',
  'frequenciasMensais',
  'frequenciaConsolidada',
  'ausencias',
  'ferias',
  'licencasPremio',
  'cestasBasicas',
  'usuarios',
];

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/** Desserializa campos JSON e boolean de uma linha do SQLite */
function deserializeRow(table, row) {
  if (!row) return row;
  const out = { ...row };
  for (const f of (JSON_FIELDS[table] || [])) {
    if (out[f] !== undefined && out[f] !== null) {
      try { out[f] = JSON.parse(out[f]); } catch (_) {}
    }
  }
  for (const f of (BOOL_FIELDS[table] || [])) {
    if (out[f] !== undefined) out[f] = out[f] === 1;
  }
  return out;
}

/** Serializa campos JSON e boolean para gravação no SQLite */
function serializeRow(table, obj) {
  const out = { ...obj };
  for (const f of (JSON_FIELDS[table] || [])) {
    if (out[f] !== undefined && typeof out[f] !== 'string') {
      out[f] = JSON.stringify(out[f]);
    }
  }
  for (const f of (BOOL_FIELDS[table] || [])) {
    if (out[f] !== undefined) out[f] = out[f] ? 1 : 0;
  }
  return out;
}

/** Salva o banco em disco (sql.js não persiste automaticamente) */
function saveDb(db) {
  const buf = Buffer.from(db.export());
  fs.writeFileSync(DB_PATH, buf);
}

/** Retorna o próximo ID para uma tabela */
function nextId(db, table) {
  const res = db.exec(`SELECT MAX(id) as m FROM "${table}"`);
  const max = res[0]?.values[0]?.[0];
  return (max || 0) + 1;
}

/** Converte resultado sql.js em array de objetos */
function toObjects(res) {
  if (!res || res.length === 0) return [];
  const { columns, values } = res[0];
  return values.map(row =>
    Object.fromEntries(columns.map((c, i) => [c, row[i]]))
  );
}

/** Aplica filtros de query string simples (?campo=valor) */
function applyFilters(rows, query) {
  const RESERVED = new Set(['_page','_limit','_sort','_order','_embed','_expand']);
  return rows.filter(row =>
    Object.entries(query)
      .filter(([k]) => !RESERVED.has(k))
      .every(([k, v]) => String(row[k]) === String(v))
  );
}

/** Aplica ordenação */
function applySort(rows, sort, order) {
  if (!sort) return rows;
  const dir = (order || 'asc').toLowerCase() === 'desc' ? -1 : 1;
  return [...rows].sort((a, b) => {
    if (a[sort] < b[sort]) return -1 * dir;
    if (a[sort] > b[sort]) return  1 * dir;
    return 0;
  });
}

/** Aplica paginação */
function applyPagination(rows, page, limit) {
  if (!page && !limit) return { data: rows, total: rows.length };
  const p = parseInt(page) || 1;
  const l = parseInt(limit) || 10;
  const start = (p - 1) * l;
  return { data: rows.slice(start, start + l), total: rows.length };
}

// ─────────────────────────────────────────────────────────────────────────────
// Bootstrap
// ─────────────────────────────────────────────────────────────────────────────
async function start() {
  const SQL = await initSqlJs();

  if (!fs.existsSync(DB_PATH)) {
    console.error('❌  database.sqlite não encontrado. Execute: node init-db.js');
    process.exit(1);
  }

  const fileBuffer = fs.readFileSync(DB_PATH);
  const db = new SQL.Database(fileBuffer);

  const app = express();
  app.use(cors());
  app.use(express.json());

  // ── Rota de health check ────────────────────────────────────────────────
  app.get('/', (_req, res) => res.json({ status: 'ok', engine: 'SQLite via sql.js' }));

  // ── Rotas dinâmicas para todas as tabelas ──────────────────────────────

  for (const table of TABLES) {

    // GET /tabela  –  listagem com filtros, sort e paginação
    app.get(`/${table}`, (req, res) => {
      try {
        const raw = db.exec(`SELECT * FROM "${table}"`);
        let rows = toObjects(raw).map(r => deserializeRow(table, r));
        rows = applyFilters(rows, req.query);
        rows = applySort(rows, req.query._sort, req.query._order);
        const { data, total } = applyPagination(rows, req.query._page, req.query._limit);
        if (req.query._page) {
          res.set('X-Total-Count', total);
          res.set('Access-Control-Expose-Headers', 'X-Total-Count');
        }
        res.json(data);
      } catch (e) {
        res.status(500).json({ error: e.message });
      }
    });

    // GET /tabela/:id
    app.get(`/${table}/:id`, (req, res) => {
      try {
        const raw = db.exec(`SELECT * FROM "${table}" WHERE id = ?`, [req.params.id]);
        const rows = toObjects(raw);
        if (!rows.length) return res.status(404).json({ error: 'Not found' });
        res.json(deserializeRow(table, rows[0]));
      } catch (e) {
        res.status(500).json({ error: e.message });
      }
    });

    // POST /tabela
    app.post(`/${table}`, (req, res) => {
      try {
        const body = serializeRow(table, req.body);
        if (!body.id) body.id = nextId(db, table);
        const cols = Object.keys(body);
        const vals = Object.values(body);
        const ph   = cols.map(() => '?').join(', ');
        db.run(
          `INSERT INTO "${table}" (${cols.map(c => `"${c}"`).join(', ')}) VALUES (${ph})`,
          vals
        );
        saveDb(db);
        res.status(201).json(deserializeRow(table, body));
      } catch (e) {
        res.status(500).json({ error: e.message });
      }
    });

    // PUT /tabela/:id  (substituição total)
    app.put(`/${table}/:id`, (req, res) => {
      try {
        const check = db.exec(`SELECT id FROM "${table}" WHERE id = ?`, [req.params.id]);
        if (!toObjects(check).length) return res.status(404).json({ error: 'Not found' });

        const body = serializeRow(table, { ...req.body, id: req.params.id });
        const cols = Object.keys(body).filter(k => k !== 'id');
        const vals = cols.map(c => body[c]);
        const set  = cols.map(c => `"${c}" = ?`).join(', ');
        db.run(`UPDATE "${table}" SET ${set} WHERE id = ?`, [...vals, req.params.id]);
        saveDb(db);
        res.json(deserializeRow(table, body));
      } catch (e) {
        res.status(500).json({ error: e.message });
      }
    });

    // PATCH /tabela/:id  (atualização parcial)
    app.patch(`/${table}/:id`, (req, res) => {
      try {
        const raw = db.exec(`SELECT * FROM "${table}" WHERE id = ?`, [req.params.id]);
        const rows = toObjects(raw);
        if (!rows.length) return res.status(404).json({ error: 'Not found' });

        const existing = deserializeRow(table, rows[0]);
        const merged   = serializeRow(table, { ...existing, ...req.body, id: req.params.id });
        const cols = Object.keys(merged).filter(k => k !== 'id');
        const vals = cols.map(c => merged[c]);
        const set  = cols.map(c => `"${c}" = ?`).join(', ');
        db.run(`UPDATE "${table}" SET ${set} WHERE id = ?`, [...vals, req.params.id]);
        saveDb(db);
        res.json(deserializeRow(table, merged));
      } catch (e) {
        res.status(500).json({ error: e.message });
      }
    });

    // DELETE /tabela/:id
    app.delete(`/${table}/:id`, (req, res) => {
      try {
        const check = db.exec(`SELECT id FROM "${table}" WHERE id = ?`, [req.params.id]);
        if (!toObjects(check).length) return res.status(404).json({ error: 'Not found' });
        db.run(`DELETE FROM "${table}" WHERE id = ?`, [req.params.id]);
        saveDb(db);
        res.json({});
      } catch (e) {
        res.status(500).json({ error: e.message });
      }
    });
  }

  // ── 404 catch-all ──────────────────────────────────────────────────────
  app.use((_req, res) => res.status(404).json({ error: 'Route not found' }));

  app.listen(PORT, () => {
    console.log(`🗄️  Backend SQLite rodando em http://localhost:${PORT}`);
    console.log(`    Tabelas: ${TABLES.join(', ')}`);
    console.log(`    Banco:   ${DB_PATH}`);
  });
}

start().catch(err => { console.error(err); process.exit(1); });
