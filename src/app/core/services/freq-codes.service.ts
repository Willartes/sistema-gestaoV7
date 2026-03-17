import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';

export interface FreqCode {
  code: string;       // sigla ex: 'P', 'FJ', 'MY'
  label: string;      // descrição ex: 'Presente'
  bg: string;         // cor de fundo ex: '#D4EDDA'
  fg: string;         // cor do texto ex: '#155724'
  contaPresenca: boolean;   // true = conta como presença no %FREQ
  contaFalta: boolean;      // true = conta no denominador mas não como presença
  fixo: boolean;            // true = não pode ser excluído (códigos do sistema)
}

// Códigos padrão do sistema — persistidos no db.json em /configuracoes.codigosFrequencia
export const CODIGOS_PADRAO: FreqCode[] = [
  { code:'P',  label:'Presente',           bg:'#D4EDDA', fg:'#155724', contaPresenca:true,  contaFalta:false, fixo:true  },
  { code:'F',  label:'Falta Injustificada',bg:'#F8D7DA', fg:'#721C24', contaPresenca:false, contaFalta:true,  fixo:true  },
  { code:'FJ', label:'Falta Justificada',  bg:'#FFE0B2', fg:'#7B3800', contaPresenca:false, contaFalta:true,  fixo:true  },
  { code:'AB', label:'Abonada',            bg:'#D1ECF1', fg:'#0C5460', contaPresenca:false, contaFalta:true,  fixo:true  },
  { code:'AT', label:'Atestado Médico',    bg:'#E8DAEF', fg:'#4A235A', contaPresenca:false, contaFalta:true,  fixo:true  },
  { code:'FE', label:'Férias',             bg:'#CCE5FF', fg:'#004085', contaPresenca:false, contaFalta:true,  fixo:true  },
  { code:'LP', label:'Licença Prêmio',     bg:'#FFF3CD', fg:'#856404', contaPresenca:false, contaFalta:true,  fixo:true  },
  { code:'LM', label:'Licença Médica',     bg:'#F5CBA7', fg:'#7D3C00', contaPresenca:false, contaFalta:true,  fixo:true  },
  { code:'FO', label:'Folga',              bg:'#F2F3F4', fg:'#5A5A5A', contaPresenca:false, contaFalta:false, fixo:true  },
  { code:'HE', label:'Hora Extra',         bg:'#A9DFBF', fg:'#1E8449', contaPresenca:true,  contaFalta:false, fixo:true  },
  { code:'SD', label:'Sem Demanda',        bg:'#EAECEE', fg:'#717D7E', contaPresenca:false, contaFalta:false, fixo:true  },
];

@Injectable({ providedIn: 'root' })
export class FreqCodesService {
  private base = 'http://localhost:3000';

  // Signal reativo: todos os componentes que consomem codes() atualizam automaticamente
  private _codes = signal<FreqCode[]>(CODIGOS_PADRAO);

  /** Lista reativa de códigos — use em templates com codes() */
  readonly codes = this._codes.asReadonly();

  /** Apenas os códigos como strings para o <select> da escala */
  readonly codeStrings = computed(() =>
    this._codes().map(c => c.code)
  );

  constructor(private http: HttpClient) {
    this.loadFromBackend();
  }

  /** Carrega do backend; se não existir, usa o padrão */
  loadFromBackend() {
    this.http.get<any>(`${this.base}/configuracoes`).subscribe({
      next: (cfg) => {
        if (cfg?.codigosFrequencia && Array.isArray(cfg.codigosFrequencia) && cfg.codigosFrequencia.length > 0) {
          this._codes.set(cfg.codigosFrequencia);
        } else {
          // Primeira vez: persiste os padrões
          this.persistir(CODIGOS_PADRAO);
        }
      },
      error: () => this._codes.set(CODIGOS_PADRAO)
    });
  }

  /** Persiste lista no backend e atualiza o signal */
  private persistir(lista: FreqCode[]): Observable<any> {
    return this.http.get<any>(`${this.base}/configuracoes`).pipe(
      tap(cfg => {
        this.http.put(`${this.base}/configuracoes`, { ...cfg, codigosFrequencia: lista }).subscribe();
      })
    );
  }

  /** Adiciona novo código */
  adicionar(novo: Omit<FreqCode, 'fixo'>): string | null {
    const lista = this._codes();
    const sigla = novo.code.trim().toUpperCase();

    if (!sigla) return 'O código não pode ser vazio.';
    if (sigla.length > 4) return 'O código pode ter no máximo 4 caracteres.';
    if (!/^[A-Z0-9]+$/.test(sigla)) return 'Use apenas letras maiúsculas e números.';
    if (lista.some(c => c.code === sigla)) return `O código "${sigla}" já existe.`;
    if (!novo.label.trim()) return 'A descrição não pode ser vazia.';

    const novaLista = [...lista, { ...novo, code: sigla, fixo: false }];
    this._codes.set(novaLista);
    this.persistir(novaLista).subscribe();
    return null; // sem erro
  }

  /** Edita label/cores de um código existente */
  editar(code: string, changes: Partial<Pick<FreqCode, 'label' | 'bg' | 'fg' | 'contaPresenca' | 'contaFalta'>>): void {
    const novaLista = this._codes().map(c =>
      c.code === code ? { ...c, ...changes } : c
    );
    this._codes.set(novaLista);
    this.persistir(novaLista).subscribe();
  }

  /** Remove código (somente não-fixos) */
  remover(code: string): string | null {
    const alvo = this._codes().find(c => c.code === code);
    if (!alvo) return 'Código não encontrado.';
    if (alvo.fixo) return `"${code}" é um código fixo do sistema e não pode ser removido.`;

    const novaLista = this._codes().filter(c => c.code !== code);
    this._codes.set(novaLista);
    this.persistir(novaLista).subscribe();
    return null;
  }

  /** Calcula %FREQ a partir dos dias usando as regras do código */
  calcPercFreq(dias: { [d: number]: string }): number {
    const codes = this._codes();
    let presencas = 0;
    let denominador = 0;
    for (const d in dias) {
      const v = dias[+d];
      const cfg = codes.find(c => c.code === v);
      if (!cfg) continue;
      if (cfg.contaPresenca) { presencas++; denominador++; }
      else if (cfg.contaFalta) { denominador++; }
    }
    return denominador > 0 ? presencas / denominador : 0;
  }

  /** Totais por código a partir do mapa de dias */
  calcTotaisDias(dias: { [d: number]: string }): { [code: string]: number } {
    const totais: { [code: string]: number } = {};
    for (const d in dias) {
      const v = dias[+d];
      if (v) totais[v] = (totais[v] || 0) + 1;
    }
    return totais;
  }

  /** Retorna o objeto FreqCode de um código */
  getCode(code: string): FreqCode | undefined {
    return this._codes().find(c => c.code === code);
  }
}
