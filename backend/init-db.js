/**
 * init-db.js
 * Lê o db.json e cria/popula o banco SQLite (database.sqlite)
 */

const initSqlJs = require('./node_modules/sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'database.sqlite');
const DB_JSON = path.join(__dirname, 'db.json');

async function init() {
  const SQL = await initSqlJs();
  const db = new SQL.Database();

  const raw = fs.readFileSync(DB_JSON, 'utf-8');
  const data = JSON.parse(raw);

  // ── configuracoes (linha única, campos JSON para listas) ──────────────
  db.run(`CREATE TABLE IF NOT EXISTS configuracoes (
    id INTEGER PRIMARY KEY DEFAULT 1,
    anoReferencia INTEGER,
    cargaHorariaDiaria INTEGER,
    diasUteisMes INTEGER,
    percFrequenciaMinima REAL,
    limiteFaltasInjustasMes INTEGER,
    diasFeriasAnuais INTEGER,
    diasLicencaPremio INTEGER,
    setores TEXT,
    statusColaborador TEXT,
    cargos TEXT,
    codigosFrequencia TEXT
  )`);

  const cfg = data.configuracoes;
  db.run(`INSERT OR REPLACE INTO configuracoes VALUES (1,?,?,?,?,?,?,?,?,?,?,?)`, [
    cfg.anoReferencia,
    cfg.cargaHorariaDiaria,
    cfg.diasUteisMes,
    cfg.percFrequenciaMinima,
    cfg.limiteFaltasInjustasMes,
    cfg.diasFeriasAnuais,
    cfg.diasLicencaPremio,
    JSON.stringify(cfg.setores),
    JSON.stringify(cfg.statusColaborador),
    JSON.stringify(cfg.cargos),
    JSON.stringify(cfg.codigosFrequencia),
  ]);

  // ── colaboradores ─────────────────────────────────────────────────────
  db.run(`CREATE TABLE IF NOT EXISTS colaboradores (
    id INTEGER PRIMARY KEY,
    matricula TEXT,
    nomeCompleto TEXT,
    cpf TEXT,
    dataNascimento TEXT,
    cargo TEXT,
    setor TEXT,
    dataAdmissao TEXT,
    tipoContrato TEXT,
    status TEXT,
    telefone TEXT,
    email TEXT,
    endereco TEXT,
    gestorDireto TEXT
  )`);

  for (const c of data.colaboradores) {
    db.run(`INSERT OR REPLACE INTO colaboradores VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, [
      c.id, c.matricula, c.nomeCompleto, c.cpf, c.dataNascimento,
      c.cargo, c.setor, c.dataAdmissao, c.tipoContrato, c.status,
      c.telefone, c.email, c.endereco, c.gestorDireto,
    ]);
  }

  // ── contratos ─────────────────────────────────────────────────────────
  db.run(`CREATE TABLE IF NOT EXISTS contratos (
    id INTEGER PRIMARY KEY,
    matricula TEXT,
    nome TEXT,
    tipoContrato TEXT,
    dataInicio TEXT,
    dataFim TEXT,
    diasParaVencer INTEGER,
    salarioBase REAL,
    cargaHoraria INTEGER,
    status TEXT,
    renovacoes INTEGER,
    observacoes TEXT
  )`);

  for (const c of data.contratos) {
    db.run(`INSERT OR REPLACE INTO contratos VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`, [
      c.id, c.matricula, c.nome, c.tipoContrato, c.dataInicio, c.dataFim,
      c.diasParaVencer, c.salarioBase, c.cargaHoraria, c.status, c.renovacoes, c.observacoes,
    ]);
  }

  // ── frequenciasMensais (dias e totais como JSON) ──────────────────────
  db.run(`CREATE TABLE IF NOT EXISTS frequenciasMensais (
    id INTEGER PRIMARY KEY,
    matricula TEXT,
    nome TEXT,
    mes INTEGER,
    ano INTEGER,
    dias TEXT,
    totais TEXT
  )`);

  for (const f of data.frequenciasMensais) {
    db.run(`INSERT OR REPLACE INTO frequenciasMensais VALUES (?,?,?,?,?,?,?)`, [
      f.id, f.matricula, f.nome, f.mes, f.ano,
      JSON.stringify(f.dias),
      JSON.stringify(f.totais),
    ]);
  }

  // ── frequenciaConsolidada ─────────────────────────────────────────────
  db.run(`CREATE TABLE IF NOT EXISTS frequenciaConsolidada (
    id INTEGER PRIMARY KEY,
    matricula TEXT,
    nome TEXT,
    setor TEXT,
    pres INTEGER,
    falt INTEGER,
    fj INTEGER,
    ab INTEGER,
    at INTEGER,
    fe INTEGER,
    lp INTEGER,
    lm INTEGER,
    fo INTEGER,
    he INTEGER,
    percFreq REAL,
    status TEXT
  )`);

  for (const f of data.frequenciaConsolidada) {
    db.run(`INSERT OR REPLACE INTO frequenciaConsolidada VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, [
      f.id, f.matricula, f.nome, f.setor,
      f.pres, f.falt, f.fj, f.ab, f.at, f.fe, f.lp, f.lm, f.fo, f.he,
      f.percFreq, f.status,
    ]);
  }

  // ── ausencias ─────────────────────────────────────────────────────────
  db.run(`CREATE TABLE IF NOT EXISTS ausencias (
    id INTEGER PRIMARY KEY,
    matricula TEXT,
    nome TEXT,
    setor TEXT,
    tipoAusencia TEXT,
    dataInicio TEXT,
    dataFim TEXT,
    dias INTEGER,
    horas INTEGER,
    documento TEXT,
    numeroDocumento TEXT,
    observacoes TEXT,
    statusAprovacao TEXT
  )`);

  for (const a of data.ausencias) {
    db.run(`INSERT OR REPLACE INTO ausencias VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`, [
      a.id, a.matricula, a.nome, a.setor, a.tipoAusencia,
      a.dataInicio, a.dataFim, a.dias, a.horas, a.documento,
      a.numeroDocumento, a.observacoes, a.statusAprovacao,
    ]);
  }

  // ── ferias ────────────────────────────────────────────────────────────
  db.run(`CREATE TABLE IF NOT EXISTS ferias (
    id INTEGER PRIMARY KEY,
    matricula TEXT,
    nome TEXT,
    setor TEXT,
    dataAdmissao TEXT,
    periodoAquisitivo TEXT,
    direitoEm TEXT,
    diasDireito INTEGER,
    dataInicio TEXT,
    dataFim TEXT,
    diasGozados INTEGER,
    diasRestantes INTEGER,
    status TEXT,
    observacoes TEXT
  )`);

  for (const f of data.ferias) {
    db.run(`INSERT OR REPLACE INTO ferias VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, [
      f.id, f.matricula, f.nome, f.setor, f.dataAdmissao,
      f.periodoAquisitivo, f.direitoEm, f.diasDireito,
      f.dataInicio, f.dataFim, f.diasGozados, f.diasRestantes,
      f.status, f.observacoes,
    ]);
  }

  // ── licencasPremio ────────────────────────────────────────────────────
  db.run(`CREATE TABLE IF NOT EXISTS licencasPremio (
    id INTEGER PRIMARY KEY,
    matricula TEXT,
    nome TEXT,
    setor TEXT,
    dataAdmissao TEXT,
    quinquenio INTEGER,
    periodoRef TEXT,
    dataDireito TEXT,
    diasDireito INTEGER,
    dataInicio TEXT,
    dataFim TEXT,
    diasGozados INTEGER,
    diasRestantes INTEGER,
    status TEXT,
    observacoes TEXT
  )`);

  for (const l of data.licencasPremio) {
    db.run(`INSERT OR REPLACE INTO licencasPremio VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, [
      l.id, l.matricula, l.nome, l.setor, l.dataAdmissao,
      l.quinquenio, l.periodoRef, l.dataDireito, l.diasDireito,
      l.dataInicio, l.dataFim, l.diasGozados, l.diasRestantes,
      l.status, l.observacoes,
    ]);
  }

  // ── cestasBasicas ─────────────────────────────────────────────────────
  db.run(`CREATE TABLE IF NOT EXISTS cestasBasicas (
    id INTEGER PRIMARY KEY,
    matricula TEXT,
    nome TEXT,
    setor TEXT,
    mes INTEGER,
    ano INTEGER,
    recebeu INTEGER,
    dataEntrega TEXT,
    assinatura TEXT,
    observacoes TEXT
  )`);

  for (const c of data.cestasBasicas) {
    db.run(`INSERT OR REPLACE INTO cestasBasicas VALUES (?,?,?,?,?,?,?,?,?,?)`, [
      c.id, c.matricula, c.nome, c.setor, c.mes, c.ano,
      c.recebeu ? 1 : 0, c.dataEntrega, c.assinatura, c.observacoes,
    ]);
  }

  // ── usuarios ──────────────────────────────────────────────────────────
  db.run(`CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY,
    nome TEXT,
    email TEXT,
    login TEXT,
    senha TEXT,
    perfil TEXT,
    setor TEXT,
    ativo INTEGER,
    criadoEm TEXT,
    ultimoAcesso TEXT,
    avatar TEXT
  )`);

  for (const u of data.usuarios) {
    db.run(`INSERT OR REPLACE INTO usuarios VALUES (?,?,?,?,?,?,?,?,?,?,?)`, [
      u.id, u.nome, u.email, u.login, u.senha, u.perfil, u.setor,
      u.ativo ? 1 : 0, u.criadoEm, u.ultimoAcesso, u.avatar,
    ]);
  }

  // Persiste no disco
  const buf = Buffer.from(db.export());
  fs.writeFileSync(DB_PATH, buf);
  db.close();

  console.log(`✅  Banco SQLite criado em: ${DB_PATH}`);
  console.log(`    Tabelas: configuracoes, colaboradores, contratos,`);
  console.log(`             frequenciasMensais, frequenciaConsolidada,`);
  console.log(`             ausencias, ferias, licencasPremio, cestasBasicas, usuarios`);
}

init().catch(err => { console.error(err); process.exit(1); });
