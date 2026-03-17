import { Component, OnInit, computed } from '@angular/core';
import { CommonModule, NgStyle } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ApiService } from '../../core/services/api.service';
import { FreqCodesService } from '../../core/services/freq-codes.service';
import { AuthService } from '../../core/services/auth.service';
import { ConfigService } from '../../core/services/config.service';
import { FrequenciaMensal, CodigoFrequencia, FrequenciaTotais } from '../../core/models/index';

// Mapa estático de meses — dias calculados dinamicamente pelo ConfigService
const MESES_MAP: { [key: string]: { num: number; label: string } } = {
  janeiro:   { num: 1,  label: 'JANEIRO'   },
  fevereiro: { num: 2,  label: 'FEVEREIRO'  },
  marco:     { num: 3,  label: 'MARÇO'      },
  abril:     { num: 4,  label: 'ABRIL'      },
  maio:      { num: 5,  label: 'MAIO'       },
  junho:     { num: 6,  label: 'JUNHO'      },
  julho:     { num: 7,  label: 'JULHO'      },
  agosto:    { num: 8,  label: 'AGOSTO'     },
  setembro:  { num: 9,  label: 'SETEMBRO'   },
  outubro:   { num: 10, label: 'OUTUBRO'    },
  novembro:  { num: 11, label: 'NOVEMBRO'   },
  dezembro:  { num: 12, label: 'DEZEMBRO'   }
};

const MESES_NAV = [
  'janeiro','fevereiro','marco','abril','maio','junho',
  'julho','agosto','setembro','outubro','novembro','dezembro'
];

// Colaboradores seed para criação de registros vazios
const COLABORADORES_SEED = [
  { id: 1, matricula: 'MAT001', nome: 'João Silva Santos' },
  { id: 2, matricula: 'MAT002', nome: 'Maria Oliveira Costa' },
  { id: 3, matricula: 'MAT003', nome: 'Pedro Almeida Souza' },
  { id: 4, matricula: 'MAT004', nome: 'Ana Carolina Lima' },
  { id: 5, matricula: 'MAT005', nome: 'Carlos Eduardo Ferreira' },
  { id: 6, matricula: 'MAT006', nome: 'Fernanda Rodrigues' },
  { id: 7, matricula: 'MAT007', nome: 'Roberto Nascimento' },
  { id: 8, matricula: 'MAT008', nome: 'Juliana Martins' },
  { id: 9, matricula: 'MAT009', nome: 'Lucas Pereira' },
  { id: 10, matricula: 'MAT010', nome: 'Patrícia Gomes' },
];

@Component({
  selector: 'app-frequencia',
  standalone: true,
  imports: [
    CommonModule, NgStyle, FormsModule,
    MatButtonModule, MatIconModule, MatSnackBarModule, MatTooltipModule
  ],
  template: `
    <!-- PAGE HEADER -->
    <div class="page-header">
      <h1 class="page-title">
        <span class="material-icons">calendar_month</span>
        Escala de Frequência – {{ mesInfo?.label }} {{ anoAtual }}
        @if (cfgSvc.isBissexto()) {
          <span class="bissexto-badge" matTooltip="Ano Bissexto — Fevereiro tem 29 dias">
            <span class="material-icons" style="font-size:14px">loop</span> Bissexto
          </span>
        }
      </h1>
      <div style="display:flex;gap:8px;align-items:center">
        <button class="nav-btn" (click)="navMes(-1)" [disabled]="mesIdx === 0">
          <span class="material-icons">chevron_left</span> Anterior
        </button>
        <button class="nav-btn" (click)="navMes(1)" [disabled]="mesIdx === 11">
          Próximo <span class="material-icons">chevron_right</span>
        </button>
      </div>
    </div>

    <!-- NAVEGAÇÃO RÁPIDA POR MÊS -->
    <div class="month-tabs mb-16">
      @for (m of mesesNav; track m.route; let i = $index) {
        <button
          class="month-tab"
          [class.active]="mesIdx === i"
          (click)="navMesDir(i)">
          {{ m.short }}
        </button>
      }
    </div>

    <!-- INFO DO MÊS: dias e dia da semana inicial -->
    @if (mesInfo) {
      <div class="mes-info-bar mb-16">
        <div class="mes-info-item">
          <span class="material-icons">calendar_today</span>
          <span>{{ totalDias }} dias em {{ mesInfo.label }}/{{ anoAtual }}</span>
        </div>
        @if (mesInfo.num === 2) {
          <div class="mes-info-item" [class.highlight-bissexto]="cfgSvc.isBissexto()">
            <span class="material-icons">{{ cfgSvc.isBissexto() ? 'event_available' : 'event' }}</span>
            <span>
              Fevereiro {{ anoAtual }}:
              <strong>{{ totalDias }} dias</strong>
              {{ cfgSvc.isBissexto() ? '— Ano Bissexto ✓' : '— Ano comum' }}
            </span>
          </div>
        }
        <div class="mes-info-item">
          <span class="material-icons">today</span>
          <span>Começa em <strong>{{ nomePrimeiroDia }}</strong></span>
        </div>
      </div>
    }

    <!-- LEGENDA DE CÓDIGOS -->
    <div class="legenda-card mb-16">
      <div class="legenda-title">
        <span class="material-icons">info</span>
        Legenda de Códigos de Frequência
      </div>
      <div class="legenda-grid">
        @for (c of freqSvc.codes(); track c.code) {
          <div class="legenda-item">
            <span class="legenda-badge" [style.background]="c.bg" [style.color]="c.fg">
              {{ c.code }}
            </span>
            <span class="legenda-label">{{ c.label }}</span>
          </div>
        }
      </div>
    </div>

    <!-- TABELA DE FREQUÊNCIA -->
    <div class="freq-table-container">
      @if (loading) {
        <div class="empty-state">
          <div class="spinner-big"></div>
          <p>Carregando frequência de {{ mesInfo?.label }}/{{ anoAtual }}...</p>
        </div>
      } @else {
        <table class="freq-table">
          <thead>
            <!-- LINHA DO DIA DA SEMANA -->
            <tr class="tr-semana">
              <th class="th-fixed th-id"></th>
              <th class="th-fixed th-mat"></th>
              <th class="th-fixed th-nome"></th>
              @for (d of diasArray; track d) {
                <th class="th-dow"
                  [class.th-weekend]="cfgSvc.isFimDeSemana(mesInfo!.num, d)"
                  [title]="cfgSvc.nomeDiaSemana(mesInfo!.num, d) + ', ' + d + '/' + mesInfo!.num + '/' + anoAtual">
                  {{ cfgSvc.nomeDiaSemana(mesInfo!.num, d) }}
                </th>
              }
              <th class="th-total" colspan="10">TOTAIS</th>
              <th class="th-perc">%</th>
            </tr>
            <!-- LINHA DO NÚMERO DO DIA -->
            <tr>
              <th class="th-fixed th-id">#</th>
              <th class="th-fixed th-mat">Matrícula</th>
              <th class="th-fixed th-nome">Nome</th>
              @for (d of diasArray; track d) {
                <th class="th-day"
                  [class.th-weekend]="cfgSvc.isFimDeSemana(mesInfo!.num, d)">
                  {{ d }}
                </th>
              }
              <th class="th-total" title="Presenças">P</th>
              <th class="th-total" title="Faltas Injustificadas">F</th>
              <th class="th-total" title="Falta Justificada">FJ</th>
              <th class="th-total" title="Abonada">AB</th>
              <th class="th-total" title="Atestado">AT</th>
              <th class="th-total" title="Férias">FE</th>
              <th class="th-total" title="Licença Prêmio">LP</th>
              <th class="th-total" title="Licença Médica">LM</th>
              <th class="th-total" title="Folga">FO</th>
              <th class="th-total" title="Hora Extra">HE</th>
              <th class="th-perc">%FREQ</th>
            </tr>
          </thead>
          <tbody>
            @for (reg of registros; track reg.matricula) {
              <tr [class.row-irregular]="reg.totais.percFreq > 0 && reg.totais.percFreq < 0.75">
                <td class="td-fixed td-id">{{ reg.id }}</td>
                <td class="td-fixed td-mat">{{ reg.matricula }}</td>
                <td class="td-fixed td-nome">{{ reg.nome }}</td>
                @for (d of diasArray; track d) {
                  <td class="td-day"
                    [ngStyle]="getCellStyle(reg.dias[d])"
                    [class.td-weekend]="cfgSvc.isFimDeSemana(mesInfo!.num, d)">
                    <select
                      class="freq-select"
                      [(ngModel)]="reg.dias[d]"
                      (change)="onCellChange(reg)"
                      [title]="getCodigoLabel(reg.dias[d])"
                      [style.color]="freqSvc.getCode(reg.dias[d])?.fg || 'inherit'"
                      [disabled]="!auth.canWrite()">
                      <option value="">—</option>
                      @for (cod of freqSvc.codes(); track cod.code) {
                        <option [value]="cod.code"
                          [style.background]="cod.bg"
                          [style.color]="cod.fg">
                          {{ cod.code }} – {{ cod.label }}
                        </option>
                      }
                    </select>
                  </td>
                }
                <!-- TOTAIS -->
                <td class="td-total td-pres">{{ reg.totais.pres }}</td>
                <td class="td-total td-falt" [class.td-alert]="reg.totais.falt > 3">{{ reg.totais.falt }}</td>
                <td class="td-total">{{ reg.totais.fj }}</td>
                <td class="td-total">{{ reg.totais.ab }}</td>
                <td class="td-total">{{ reg.totais.at }}</td>
                <td class="td-total">{{ reg.totais.fe }}</td>
                <td class="td-total">{{ reg.totais.lp }}</td>
                <td class="td-total">{{ reg.totais.lm }}</td>
                <td class="td-total td-fo">{{ reg.totais.fo }}</td>
                <td class="td-total td-he">{{ reg.totais.he }}</td>
                <td class="td-perc"
                  [class.perc-ok]="reg.totais.percFreq >= 0.75"
                  [class.perc-bad]="reg.totais.percFreq > 0 && reg.totais.percFreq < 0.75"
                  [class.perc-zero]="reg.totais.percFreq === 0">
                  {{ reg.totais.percFreq > 0 ? (reg.totais.percFreq | percent:'1.1-1') : '—' }}
                </td>
              </tr>
            }
          </tbody>
          <!-- LINHA DE TOTAIS GERAIS -->
          @if (registros.length > 0) {
            <tfoot>
              <tr class="tr-totals">
                <td class="td-fixed" colspan="3"
                  style="text-align:right;padding-right:10px;font-weight:700;font-size:12px">
                  TOTAIS GERAIS
                </td>
                @for (d of diasArray; track d) {
                  <td class="td-day" [class.td-weekend]="cfgSvc.isFimDeSemana(mesInfo!.num, d)"></td>
                }
                <td class="td-total td-pres">{{ somaColuna('pres') }}</td>
                <td class="td-total td-falt">{{ somaColuna('falt') }}</td>
                <td class="td-total">{{ somaColuna('fj') }}</td>
                <td class="td-total">{{ somaColuna('ab') }}</td>
                <td class="td-total">{{ somaColuna('at') }}</td>
                <td class="td-total">{{ somaColuna('fe') }}</td>
                <td class="td-total">{{ somaColuna('lp') }}</td>
                <td class="td-total">{{ somaColuna('lm') }}</td>
                <td class="td-total">{{ somaColuna('fo') }}</td>
                <td class="td-total">{{ somaColuna('he') }}</td>
                <td class="td-perc">{{ mediaFreq() | percent:'1.1-1' }}</td>
              </tr>
            </tfoot>
          }
        </table>
      }
    </div>

    <!-- RODAPÉ DE AÇÕES -->
    <div class="footer-actions">
      <span class="footer-info">
        <span class="material-icons">info</span>
        {{ registros.length }} colaboradores ·
        {{ totalDias }} dias ·
        {{ mesInfo?.label }}/{{ anoAtual }}
        @if (cfgSvc.isBissexto() && mesInfo?.num === 2) {
          · <span style="color:var(--color-accent);font-weight:600">Bissexto ✓</span>
        }
      </span>
      @if (auth.canWrite()) {
        <button class="save-btn" (click)="saveAll()" [disabled]="saving">
          @if (saving) {
            <span class="spinner-sm"></span> Salvando...
          } @else {
            <span class="material-icons">save</span> Salvar Alterações
          }
        </button>
      }
      @if (!auth.canWrite()) {
        <span style="font-size:13px;color:var(--color-warning);display:flex;align-items:center;gap:6px">
          <span class="material-icons" style="font-size:16px">lock</span> Modo somente leitura
        </span>
      }
    </div>
  `,
  styles: [`
    /* NAV */
    .nav-btn {
      display:inline-flex;align-items:center;gap:4px;padding:8px 16px;
      border:1px solid var(--color-border);background:white;border-radius:6px;
      cursor:pointer;font-size:13px;font-weight:500;color:var(--color-text);transition:all 0.15s;
    }
    .nav-btn:hover:not(:disabled){background:var(--color-primary);color:white;border-color:var(--color-primary);}
    .nav-btn:disabled{opacity:0.4;cursor:not-allowed;}
    .nav-btn .material-icons{font-size:18px;}

    /* BISSEXTO BADGE */
    .bissexto-badge {
      display:inline-flex;align-items:center;gap:4px;
      background:linear-gradient(135deg,#FFF3CD,#FFE082);
      color:#856404;font-size:11px;font-weight:700;
      padding:3px 10px;border-radius:12px;border:1px solid #FFD54F;
      margin-left:8px;letter-spacing:0.3px;
    }

    /* MES INFO BAR */
    .mes-info-bar {
      display:flex;gap:12px;flex-wrap:wrap;
      background:white;border-radius:8px;padding:10px 16px;
      box-shadow:0 2px 8px rgba(0,0,0,0.06);
    }
    .mes-info-item {
      display:flex;align-items:center;gap:7px;
      font-size:13px;color:var(--color-text-muted);
    }
    .mes-info-item .material-icons{font-size:17px;color:var(--color-primary);}
    .mes-info-item strong{color:var(--color-text);}
    .highlight-bissexto {
      background:#FFFDE7;border:1px solid #FFD54F;
      border-radius:6px;padding:4px 10px;color:#856404;
    }
    .highlight-bissexto .material-icons{color:#F9A825;}

    /* MONTH TABS */
    .month-tabs{display:flex;flex-wrap:wrap;gap:4px;background:white;padding:8px 12px;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,0.07);}
    .month-tab{padding:6px 14px;border:none;background:#F0F4F0;border-radius:6px;cursor:pointer;font-size:12px;font-weight:500;color:var(--color-text-muted);transition:all 0.15s;font-family:'Roboto',sans-serif;}
    .month-tab:hover{background:#D4E8D4;color:var(--color-primary);}
    .month-tab.active{background:var(--color-primary);color:white;box-shadow:0 3px 10px rgba(45,90,27,0.3);}

    /* LEGENDA */
    .legenda-card{background:white;border-radius:8px;padding:16px 20px;box-shadow:0 2px 8px rgba(0,0,0,0.07);}
    .legenda-title{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;color:var(--color-primary);margin-bottom:14px;text-transform:uppercase;letter-spacing:0.5px;}
    .legenda-title .material-icons{font-size:18px;color:var(--color-accent);}
    .legenda-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;}
    .legenda-item{display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:6px;background:#FAFBFA;border:1px solid #E8EDE8;}
    .legenda-badge{display:inline-flex;align-items:center;justify-content:center;min-width:32px;height:24px;padding:0 6px;border-radius:4px;font-size:11px;font-weight:700;flex-shrink:0;}
    .legenda-label{font-size:12px;color:var(--color-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}

    /* TABLE CONTAINER */
    .freq-table-container{background:white;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,0.08);overflow-x:auto;}

    /* TABLE */
    .freq-table{border-collapse:collapse;white-space:nowrap;font-size:12px;width:100%;}

    /* Header rows */
    .freq-table thead tr{background:var(--color-primary);}
    .freq-table thead th{color:white;font-weight:600;padding:7px 4px;text-align:center;border-right:1px solid rgba(255,255,255,0.12);position:sticky;top:0;z-index:2;}

    /* Day-of-week row */
    .tr-semana th{font-size:10px;padding:4px 2px;opacity:0.8;font-weight:500;letter-spacing:0.3px;}
    .th-dow{min-width:38px;font-size:10px;}

    /* Tfoot */
    .freq-table tfoot tr{background:#E8F5E8;border-top:2px solid var(--color-primary);}
    .freq-table tfoot td{font-weight:700;font-size:12px;padding:8px 4px;text-align:center;}

    /* Fixed columns */
    .th-fixed,.td-fixed{position:sticky;background:inherit;z-index:3;border-right:2px solid rgba(255,255,255,0.2);}
    .th-fixed{z-index:4;background:var(--color-primary);}
    .td-fixed{background:white;border-right:1px solid #D0DDD0;}
    .tr-totals .td-fixed{background:#E8F5E8;}

    .th-id,.td-id{left:0;min-width:36px;}
    .th-mat,.td-mat{left:36px;min-width:76px;font-size:11px;}
    .th-nome,.td-nome{left:112px;min-width:160px;text-align:left!important;padding-left:8px!important;}

    /* Weekend highlight */
    .th-weekend{background:rgba(0,0,0,0.22)!important;}
    .td-weekend{background:#F5F5F5!important;opacity:0.7;}

    /* Numeric header */
    .th-day{min-width:38px;font-size:11px;}
    .th-total{min-width:40px;background:rgba(0,0,0,0.2)!important;font-size:11px;}
    .th-perc{min-width:68px;background:rgba(0,0,0,0.25)!important;font-size:11px;}

    /* Body cells */
    .freq-table tbody tr:hover{background:#F0F8F0;}
    .freq-table tbody tr:hover .td-fixed{background:#F0F8F0;}
    .row-irregular{background:#FFF5F5!important;}
    .row-irregular .td-fixed{background:#FFF5F5!important;}

    .td-day{padding:2px!important;border:1px solid #E8EDE8;text-align:center;}
    .td-fixed{padding:6px 4px;font-size:12px;}
    .td-id{text-align:center;color:var(--color-text-muted);}
    .td-mat{font-size:11px;color:var(--color-text-muted);}
    .td-nome{font-weight:500;}

    .td-total{padding:4px 2px!important;text-align:center;font-weight:600;border:1px solid #D8E8D8;background:#F5FAF5;font-size:12px;}
    .td-pres{color:#27AE60;}
    .td-falt{color:var(--color-danger);}
    .td-alert{background:#FDEDEC!important;color:var(--color-danger)!important;}
    .td-fo{color:#7F8C8D;}
    .td-he{color:#1B5C5A;}

    .td-perc{padding:4px 6px!important;text-align:center;font-weight:700;border:1px solid #D8E8D8;font-size:12px;min-width:68px;}
    .perc-ok{color:#27AE60;background:#EAF8EE;}
    .perc-bad{color:var(--color-danger);background:#FDEDEC;}
    .perc-zero{color:#AAA;background:#F5F5F5;}

    /* Select */
    .freq-select{width:100%;height:26px;border:none;background:transparent;text-align:center;text-align-last:center;font-size:11px;font-weight:700;cursor:pointer;outline:none;font-family:'Roboto',sans-serif;appearance:none;-webkit-appearance:none;padding:0 2px;}
    .freq-select:disabled{cursor:default;opacity:0.7;}

    /* Empty state */
    .empty-state{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:60px;gap:16px;color:var(--color-text-muted);}

    /* Spinners */
    .spinner-big{width:40px;height:40px;border:3px solid #D0DDD0;border-top-color:var(--color-primary);border-radius:50%;animation:spin 0.8s linear infinite;}
    .spinner-sm{width:16px;height:16px;display:inline-block;border:2px solid rgba(255,255,255,0.4);border-top-color:white;border-radius:50%;animation:spin 0.7s linear infinite;vertical-align:middle;}
    @keyframes spin{to{transform:rotate(360deg);}}

    /* Footer */
    .footer-actions{display:flex;align-items:center;justify-content:space-between;margin-top:14px;flex-wrap:wrap;gap:12px;}
    .footer-info{display:flex;align-items:center;gap:6px;font-size:13px;color:var(--color-text-muted);}
    .footer-info .material-icons{font-size:16px;}

    .save-btn{display:inline-flex;align-items:center;gap:8px;padding:10px 22px;background:var(--color-primary);color:white;border:none;border-radius:8px;font-size:14px;font-weight:600;cursor:pointer;transition:all 0.2s;box-shadow:0 4px 14px rgba(45,90,27,0.3);font-family:'Roboto',sans-serif;}
    .save-btn:hover:not(:disabled){background:#3A6F24;transform:translateY(-1px);}
    .save-btn:disabled{opacity:0.6;cursor:not-allowed;transform:none;}
    .save-btn .material-icons{font-size:18px;}
  `]
})
export class FrequenciaComponent implements OnInit {
  mesParam = '';
  mesIdx = 0;
  mesInfo: { num: number; label: string } | null = null;
  diasArray: number[] = [];
  totalDias = 0;
  registros: FrequenciaMensal[] = [];
  loading = false;
  saving = false;

  get anoAtual(): number { return this.cfgSvc.ano(); }
  get nomePrimeiroDia(): string {
    if (!this.mesInfo) return '';
    return this.cfgSvc.nomeDiaSemana(this.mesInfo.num, 1);
  }

  get allCodigos(): string[] { return ['', ...this.freqSvc.codeStrings()]; }
  get codigos() { return this.freqSvc.codes(); }

  mesesNav = [
    {short:'Jan',route:'janeiro'},{short:'Fev',route:'fevereiro'},{short:'Mar',route:'marco'},
    {short:'Abr',route:'abril'},{short:'Mai',route:'maio'},{short:'Jun',route:'junho'},
    {short:'Jul',route:'julho'},{short:'Ago',route:'agosto'},{short:'Set',route:'setembro'},
    {short:'Out',route:'outubro'},{short:'Nov',route:'novembro'},{short:'Dez',route:'dezembro'}
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    private snack: MatSnackBar,
    public freqSvc: FreqCodesService,
    public auth: AuthService,
    public cfgSvc: ConfigService
  ) {}

  ngOnInit() {
    this.route.params.subscribe(p => {
      this.mesParam = p['mes'];
      this.mesIdx = MESES_NAV.indexOf(this.mesParam);
      this.mesInfo = MESES_MAP[this.mesParam] || null;
      if (this.mesInfo) {
        this.recalcularDias();
        this.loadData();
      }
    });
  }

  /** Recalcula dias do mês usando o ano atual do ConfigService (respeita bissexto) */
  recalcularDias() {
    if (!this.mesInfo) return;
    this.totalDias = this.cfgSvc.diasNoMes(this.mesInfo.num);
    this.diasArray = Array.from({ length: this.totalDias }, (_, i) => i + 1);
  }

  loadData() {
    if (!this.mesInfo) return;
    this.loading = true;
    // Usa o ano do ConfigService em vez de 2025 hardcoded
    this.api.getFrequenciaMes(this.mesInfo.num, this.anoAtual).subscribe(data => {
      if (data && data.length > 0) {
        this.registros = data.map(r => ({ ...r, dias: { ...r.dias } }));
      } else {
        this.registros = this.criarRegistrosVazios();
      }
      this.loading = false;
    });
  }

  criarRegistrosVazios(): FrequenciaMensal[] {
    return COLABORADORES_SEED.map((col, idx) => {
      const dias: { [dia: number]: CodigoFrequencia } = {};
      for (let d = 1; d <= this.totalDias; d++) {
        dias[d] = '';
      }
      return {
        id: (this.mesInfo!.num - 1) * 10 + idx + 1 + 100,
        matricula: col.matricula,
        nome: col.nome,
        mes: this.mesInfo!.num,
        ano: this.anoAtual,      // <-- usa o ano do ConfigService
        dias,
        totais: { pres:0, falt:0, fj:0, ab:0, at:0, fe:0, lp:0, lm:0, fo:0, he:0, percFreq:0 }
      } as FrequenciaMensal;
    });
  }

  getCellStyle(code: string | undefined): { [k: string]: string } {
    if (!code) return {};
    const c = this.freqSvc.getCode(code);
    return c ? { background: c.bg, color: c.fg } : {};
  }

  getCodigoLabel(code: string | undefined): string {
    if (!code) return '—';
    return this.freqSvc.getCode(code)?.label || code;
  }

  calcTotais(reg: FrequenciaMensal): FrequenciaTotais {
    const t: FrequenciaTotais = { pres:0,falt:0,fj:0,ab:0,at:0,fe:0,lp:0,lm:0,fo:0,he:0,percFreq:0 };
    for (const d in reg.dias) {
      const v = reg.dias[+d];
      if (!v) continue;
      if      (v === 'P')  t.pres++;
      else if (v === 'F')  t.falt++;
      else if (v === 'FJ') t.fj++;
      else if (v === 'AB') t.ab++;
      else if (v === 'AT') t.at++;
      else if (v === 'FE') t.fe++;
      else if (v === 'LP') t.lp++;
      else if (v === 'LM') t.lm++;
      else if (v === 'FO') t.fo++;
      else if (v === 'HE') t.he++;
    }
    t.percFreq = this.freqSvc.calcPercFreq(reg.dias);
    return t;
  }

  onCellChange(reg: FrequenciaMensal) {
    reg.totais = this.calcTotais(reg);
  }

  somaColuna(campo: keyof FrequenciaTotais): number {
    return this.registros.reduce((s, r) => s + (r.totais[campo] as number), 0);
  }

  mediaFreq(): number {
    const validos = this.registros.filter(r => r.totais.percFreq > 0);
    if (!validos.length) return 0;
    return validos.reduce((s, r) => s + r.totais.percFreq, 0) / validos.length;
  }

  async saveAll() {
    if (!this.auth.canWrite()) {
      this.snack.open('Sem permissão para salvar.', '', { duration: 2000 });
      return;
    }
    this.saving = true;
    try {
      for (const reg of this.registros) {
        if (reg.id > 200) {
          const { id, ...payload } = reg;
          await this.api.createFrequencia(payload).toPromise();
        } else {
          await this.api.updateFrequencia(reg.id, reg).toPromise();
        }
      }
      this.loadData();
      this.snack.open(
        `✅ Frequência de ${this.mesInfo?.label}/${this.anoAtual} salva!`,
        '', { duration: 3000 }
      );
    } catch {
      this.snack.open('❌ Erro ao salvar. Tente novamente.', '', { duration: 3000 });
    }
    this.saving = false;
  }

  navMes(dir: number) {
    const i = this.mesIdx + dir;
    if (i >= 0 && i <= 11) this.router.navigate(['/frequencia', MESES_NAV[i]]);
  }

  navMesDir(idx: number) {
    this.router.navigate(['/frequencia', MESES_NAV[idx]]);
  }
}
