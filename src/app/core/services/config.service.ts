import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class ConfigService {
  private base = 'http://localhost:3000';

  // Signal reativo — atualizado sempre que Configurações salvar
  private _ano = signal<number>(new Date().getFullYear());

  /** Ano de referência atual (reativo) */
  readonly ano = this._ano.asReadonly();

  constructor(private http: HttpClient) {
    this.loadAno();
  }

  loadAno() {
    this.http.get<any>(`${this.base}/configuracoes`).subscribe({
      next: (cfg) => {
        if (cfg?.anoReferencia) {
          this._ano.set(Number(cfg.anoReferencia));
        }
      },
      error: () => {}
    });
  }

  /** Atualiza o ano no signal (chamado após salvar configurações) */
  setAno(ano: number) {
    this._ano.set(ano);
  }

  /**
   * Retorna se o ano configurado é bissexto.
   * Um ano é bissexto se:
   *   - Divisível por 4, E
   *   - Não divisível por 100 OU divisível por 400
   */
  isBissexto(ano?: number): boolean {
    const y = ano ?? this._ano();
    return (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);
  }

  /**
   * Retorna o número de dias de um mês num ano, respeitando anos bissextos.
   * @param mes  número do mês (1–12)
   * @param ano  ano (usa o configurado se omitido)
   */
  diasNoMes(mes: number, ano?: number): number {
    const y = ano ?? this._ano();
    // new Date(ano, mes, 0) retorna o último dia do mês anterior = dias do mês (mes-1 em JS é base-0)
    return new Date(y, mes, 0).getDate();
  }

  /**
   * Retorna se um dia de um mês é fim de semana no ano configurado.
   */
  isFimDeSemana(mes: number, dia: number, ano?: number): boolean {
    const y = ano ?? this._ano();
    const dow = new Date(y, mes - 1, dia).getDay(); // 0 = domingo, 6 = sábado
    return dow === 0 || dow === 6;
  }

  /**
   * Retorna o nome do dia da semana abreviado (Dom, Seg, ...) para um dia.
   */
  nomeDiaSemana(mes: number, dia: number, ano?: number): string {
    const y = ano ?? this._ano();
    const nomes = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
    return nomes[new Date(y, mes - 1, dia).getDay()];
  }
}
