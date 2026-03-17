// ============= colaborador.model.ts =============
export interface Colaborador {
  id: number;
  matricula: string;
  nomeCompleto: string;
  cpf: string;
  dataNascimento: string;
  idade?: number;
  cargo: string;
  setor: string;
  dataAdmissao: string;
  tempoServico?: string;
  tipoContrato: 'CLT' | 'Estatutário' | 'Temporário' | 'Comissionado' | 'Estagiário';
  status: 'Ativo' | 'Férias' | 'Licença' | 'Afastado' | 'Desligado';
  telefone: string;
  email: string;
  endereco: string;
  gestorDireto: string;
}

// ============= contrato.model.ts =============
export interface Contrato {
  id: number;
  matricula: string;
  nome: string;
  tipoContrato: string;
  dataInicio: string;
  dataFim: string | null;
  diasParaVencer: number | string;
  salarioBase: number;
  cargaHoraria: string;
  status: 'Vigente' | 'Licença' | 'Encerrado';
  renovacoes: number;
  observacoes: string;
}

// ============= frequencia.model.ts =============
export type CodigoFrequencia = 'P'|'F'|'FJ'|'AB'|'AT'|'FE'|'LP'|'LM'|'FO'|'HE'|'SD'|'';

export interface FrequenciaTotais {
  pres: number;
  falt: number;
  fj: number;
  ab: number;
  at: number;
  fe: number;
  lp: number;
  lm: number;
  fo: number;
  he: number;
  percFreq: number;
}

export interface FrequenciaMensal {
  id: number;
  matricula: string;
  nome: string;
  mes: number;
  ano: number;
  dias: { [dia: number]: CodigoFrequencia };
  totais: FrequenciaTotais;
}

export interface FrequenciaConsolidada extends FrequenciaTotais {
  id: number;
  matricula: string;
  nome: string;
  setor: string;
  status: 'REGULAR' | 'IRREGULAR';
}

// ============= ausencia.model.ts =============
export interface Ausencia {
  id: number;
  matricula: string;
  nome: string;
  setor: string;
  tipoAusencia: string;
  dataInicio: string;
  dataFim: string;
  dias?: number;
  horas?: number;
  documento: string;
  numeroDocumento: string;
  observacoes: string;
  statusAprovacao: 'Registrado' | 'Aprovado' | 'Reprovado';
}

// ============= ferias.model.ts =============
export interface Ferias {
  id: number;
  matricula: string;
  nome: string;
  setor: string;
  dataAdmissao: string;
  periodoAquisitivo: string;
  direitoEm: string;
  diasDireito: number;
  dataInicio: string | null;
  dataFim: string | null;
  diasGozados: number;
  diasRestantes: number;
  status: 'Programado'|'Parcial'|'Disponível'|'Concluído'|'Futuro'|'Em Andamento';
  observacoes: string;
}

// ============= licenca-premio.model.ts =============
export interface LicencaPremio {
  id: number;
  matricula: string;
  nome: string;
  setor: string;
  dataAdmissao: string;
  quinquenio: string;
  periodoRef: string;
  dataDireito: string;
  diasDireito: number;
  dataInicio: string | null;
  dataFim: string | null;
  diasGozados: number;
  diasRestantes: number;
  status: 'Concluído'|'Disponível'|'Parcial'|'Futuro';
  observacoes: string;
}

// ============= cesta-basica.model.ts =============
export interface CestaBasica {
  id: number;
  matricula: string;
  nome: string;
  setor: string;
  mes: string;
  ano: number;
  recebeu: boolean;
  dataEntrega: string | null;
  assinatura: string | null;
  observacoes: string;
}

// ============= configuracoes.model.ts =============
export interface Configuracoes {
  anoReferencia: number;
  cargaHorariaDiaria: number;
  diasUteisMes: number;
  percFrequenciaMinima: number;
  limiteFaltasInjustasMes: number;
  diasFeriasAnuais: number;
  diasLicencaPremio: number;
  setores: string[];
  statusColaborador: string[];
  cargos: string[];
}

export interface DashboardData {
  totalColaboradores: number;
  ativos: number;
  emFerias: number;
  totalAusencias: number;
  contratosVigentes: number;
  licencasDisponiveis: number;
  contratosVencer30dias: number;
  feriasVencidas: number;
  ausenciasPendentes: number;
  porSetor: { [key: string]: number };
  porTipoContrato: { [key: string]: number };
  porTipoAusencia: { [key: string]: number };
  resumoFrequencia: {
    totalPres: number;
    totalFalt: number;
    totalFj: number;
    totalAt: number;
    mediaFreq: number;
  };
}
