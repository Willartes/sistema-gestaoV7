import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ApiService } from '../../core/services/api.service';
import { ConfigService } from '../../core/services/config.service';
import { FrequenciaConsolidada } from '../../core/models/index';

@Component({
  selector: 'app-frequencia-consolidada',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatTableModule, MatPaginatorModule, MatSortModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatTooltipModule
  ],
  template: `
    <div class="page-header">
      <h1 class="page-title">
        <span class="material-icons">bar_chart</span>
        Frequência Consolidada Anual – {{ cfgSvc.ano() }}
      </h1>
      <button mat-stroked-button (click)="exportCsv()">
        <mat-icon>download</mat-icon> Exportar CSV
      </button>
    </div>

    <!-- FILTROS -->
    <div class="filter-bar mb-16">
      <div class="filter-field">
        <span class="material-icons filter-icon">search</span>
        <input
          class="filter-input"
          type="text"
          placeholder="Buscar por nome ou matrícula..."
          [(ngModel)]="searchText"
          (ngModelChange)="applyFilter()">
        @if (searchText) {
          <button class="filter-clear" (click)="searchText = ''; applyFilter()">
            <span class="material-icons">close</span>
          </button>
        }
      </div>

      <div class="filter-select-wrap">
        <label class="filter-label">Setor</label>
        <select class="filter-select" [(ngModel)]="filterSetor" (change)="applyFilter()">
          <option value="">Todos os Setores</option>
          @for (s of setores; track s) {
            <option [value]="s">{{ s }}</option>
          }
        </select>
        <span class="material-icons select-arrow">expand_more</span>
      </div>

      <div class="filter-select-wrap">
        <label class="filter-label">Status</label>
        <select class="filter-select" [(ngModel)]="filterStatus" (change)="applyFilter()">
          <option value="">Todos os Status</option>
          <option value="REGULAR">Regular</option>
          <option value="IRREGULAR">Irregular</option>
        </select>
        <span class="material-icons select-arrow">expand_more</span>
      </div>

      <div class="filter-info">
        <span class="material-icons" style="font-size:16px">filter_list</span>
        {{ dataSource.filteredData.length }} de {{ dataSource.data.length }} registros
      </div>
    </div>

    <!-- TABELA -->
    <div class="table-container">
      <table mat-table [dataSource]="dataSource" matSort class="consolidada-table">

        <ng-container matColumnDef="matricula">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Matrícula</th>
          <td mat-cell *matCellDef="let row">
            <span class="matricula-badge">{{ row.matricula }}</span>
          </td>
        </ng-container>

        <ng-container matColumnDef="nome">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Nome</th>
          <td mat-cell *matCellDef="let row"><strong>{{ row.nome }}</strong></td>
        </ng-container>

        <ng-container matColumnDef="setor">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Setor</th>
          <td mat-cell *matCellDef="let row">
            <span class="setor-chip">{{ row.setor }}</span>
          </td>
        </ng-container>

        <ng-container matColumnDef="pres">
          <th mat-header-cell *matHeaderCellDef mat-sort-header
            matTooltip="Total de Presenças (P + HE)">PRES</th>
          <td mat-cell *matCellDef="let row"
            style="font-weight:700;color:#27AE60;text-align:center">{{ row.pres }}</td>
        </ng-container>

        <ng-container matColumnDef="falt">
          <th mat-header-cell *matHeaderCellDef mat-sort-header
            matTooltip="Faltas Injustificadas">FALT</th>
          <td mat-cell *matCellDef="let row" style="text-align:center">
            <span [class]="row.falt > 3 ? 'badge-alert' : 'badge-num'">{{ row.falt }}</span>
          </td>
        </ng-container>

        <ng-container matColumnDef="fj">
          <th mat-header-cell *matHeaderCellDef matTooltip="Falta Justificada">FJ</th>
          <td mat-cell *matCellDef="let row" style="text-align:center;color:#C97A1A">{{ row.fj }}</td>
        </ng-container>

        <ng-container matColumnDef="ab">
          <th mat-header-cell *matHeaderCellDef matTooltip="Abonada">AB</th>
          <td mat-cell *matCellDef="let row" style="text-align:center;color:#0C5460">{{ row.ab }}</td>
        </ng-container>

        <ng-container matColumnDef="at">
          <th mat-header-cell *matHeaderCellDef matTooltip="Atestado Médico">AT</th>
          <td mat-cell *matCellDef="let row" style="text-align:center;color:#8E44AD">{{ row.at }}</td>
        </ng-container>

        <ng-container matColumnDef="fe">
          <th mat-header-cell *matHeaderCellDef matTooltip="Férias">FE</th>
          <td mat-cell *matCellDef="let row" style="text-align:center;color:#004085">{{ row.fe }}</td>
        </ng-container>

        <ng-container matColumnDef="lp">
          <th mat-header-cell *matHeaderCellDef matTooltip="Licença Prêmio">LP</th>
          <td mat-cell *matCellDef="let row" style="text-align:center;color:#856404">{{ row.lp }}</td>
        </ng-container>

        <ng-container matColumnDef="lm">
          <th mat-header-cell *matHeaderCellDef matTooltip="Licença Médica">LM</th>
          <td mat-cell *matCellDef="let row" style="text-align:center;color:#7D3C00">{{ row.lm }}</td>
        </ng-container>

        <ng-container matColumnDef="fo">
          <th mat-header-cell *matHeaderCellDef matTooltip="Folga">FO</th>
          <td mat-cell *matCellDef="let row" style="text-align:center;color:#5A5A5A">{{ row.fo }}</td>
        </ng-container>

        <ng-container matColumnDef="he">
          <th mat-header-cell *matHeaderCellDef matTooltip="Hora Extra">HE</th>
          <td mat-cell *matCellDef="let row" style="text-align:center;color:#1E8449;font-weight:600">{{ row.he }}</td>
        </ng-container>

        <ng-container matColumnDef="percFreq">
          <th mat-header-cell *matHeaderCellDef mat-sort-header matTooltip="% de Frequência">%FREQ</th>
          <td mat-cell *matCellDef="let row">
            <div class="perc-wrap">
              <span [class]="row.percFreq < 0.75 ? 'perc-bad' : 'perc-ok'">
                {{ row.percFreq | percent:'1.2-2' }}
              </span>
              <div class="perc-bar-bg">
                <div class="perc-bar-fill"
                  [style.width.%]="row.percFreq * 100"
                  [style.background]="row.percFreq < 0.75 ? '#C0392B' : '#27AE60'">
                </div>
              </div>
            </div>
          </td>
        </ng-container>

        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef>Status</th>
          <td mat-cell *matCellDef="let row">
            <span [class]="row.status === 'REGULAR' ? 'chip-regular' : 'chip-irregular'">
              {{ row.status }}
            </span>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns; sticky: true"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"
          [class.row-irregular]="row.percFreq < 0.75">
        </tr>

        <!-- Linha de nenhum resultado -->
        <tr class="mat-row" *matNoDataRow>
          <td [attr.colspan]="displayedColumns.length" style="padding:40px;text-align:center;color:var(--color-text-muted)">
            <span class="material-icons" style="font-size:40px;display:block;margin-bottom:8px">search_off</span>
            Nenhum resultado encontrado para os filtros aplicados.
            <br>
            <button mat-button style="margin-top:8px;color:var(--color-primary)" (click)="clearFilters()">
              Limpar filtros
            </button>
          </td>
        </tr>
      </table>

      <mat-paginator
        [pageSizeOptions]="[5, 10, 25]"
        [pageSize]="10"
        showFirstLastButtons>
      </mat-paginator>
    </div>

    <!-- TOTAIS GERAIS (sempre com dados da lista original, não filtrada) -->
    @if (totais) {
      <div class="totais-section">
        <div class="totais-header">
          <span class="material-icons">summarize</span>
          Totais Gerais
          <span class="totais-note">
            {{ filterSetor || filterStatus || searchText ? '(dados filtrados)' : '(todos os colaboradores)' }}
          </span>
        </div>
        <div class="totais-grid">
          <div class="totais-card totais-pres">
            <div class="tc-value">{{ totais.pres }}</div>
            <div class="tc-label">Total Presenças</div>
          </div>
          <div class="totais-card totais-falt">
            <div class="tc-value">{{ totais.falt }}</div>
            <div class="tc-label">Total Faltas Injust.</div>
          </div>
          <div class="totais-card totais-fj">
            <div class="tc-value">{{ totais.fj }}</div>
            <div class="tc-label">Total Faltas Just.</div>
          </div>
          <div class="totais-card totais-at">
            <div class="tc-value">{{ totais.at }}</div>
            <div class="tc-label">Total Atestados</div>
          </div>
          <div class="totais-card totais-fo">
            <div class="tc-value">{{ totais.fo }}</div>
            <div class="tc-label">Total Folgas</div>
          </div>
          <div class="totais-card totais-he">
            <div class="tc-value">{{ totais.he }}</div>
            <div class="tc-label">Total Horas Extra</div>
          </div>
          <div class="totais-card totais-freq">
            <div class="tc-value">{{ totais.mediaFreq | percent:'1.2-2' }}</div>
            <div class="tc-label">Média de Frequência</div>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    /* ---- FILTER BAR ---- */
    .filter-bar {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
      background: white;
      padding: 14px 16px;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.07);
    }

    .filter-field {
      display: flex;
      align-items: center;
      gap: 8px;
      background: #F5F7F5;
      border: 1.5px solid #D0DDD0;
      border-radius: 8px;
      padding: 0 12px;
      height: 42px;
      flex: 1;
      min-width: 220px;
      transition: border-color 0.2s;
    }
    .filter-field:focus-within {
      border-color: var(--color-primary);
      background: white;
      box-shadow: 0 0 0 3px rgba(45,90,27,0.08);
    }
    .filter-icon { font-size: 18px; color: var(--color-text-muted); flex-shrink: 0; }
    .filter-input {
      flex: 1; border: none; background: transparent;
      outline: none; font-size: 14px; font-family: 'Roboto', sans-serif;
      color: var(--color-text);
    }
    .filter-input::placeholder { color: #AABAA0; }
    .filter-clear {
      background: none; border: none; cursor: pointer;
      color: var(--color-text-muted); display: flex; align-items: center;
      padding: 2px;
    }
    .filter-clear .material-icons { font-size: 16px; }

    .filter-select-wrap {
      position: relative;
      display: flex;
      flex-direction: column;
      min-width: 160px;
    }
    .filter-label {
      font-size: 10px;
      font-weight: 600;
      color: var(--color-text-muted);
      text-transform: uppercase;
      letter-spacing: 0.6px;
      margin-bottom: 2px;
      padding-left: 2px;
    }
    .filter-select {
      appearance: none; -webkit-appearance: none;
      width: 100%;
      height: 38px;
      padding: 0 32px 0 12px;
      background: #F5F7F5;
      border: 1.5px solid #D0DDD0;
      border-radius: 8px;
      font-size: 13px;
      font-family: 'Roboto', sans-serif;
      color: var(--color-text);
      cursor: pointer;
      outline: none;
      transition: all 0.2s;
    }
    .filter-select:focus {
      border-color: var(--color-primary);
      background: white;
      box-shadow: 0 0 0 3px rgba(45,90,27,0.08);
    }
    .filter-select:hover { border-color: var(--color-primary); }
    .select-arrow {
      position: absolute; right: 8px; bottom: 9px;
      font-size: 18px; color: var(--color-text-muted);
      pointer-events: none;
    }

    .filter-info {
      display: flex; align-items: center; gap: 6px;
      font-size: 13px; color: var(--color-text-muted);
      margin-left: auto; white-space: nowrap;
    }

    /* ---- TABLE ---- */
    .consolidada-table { width: 100%; }

    .mat-mdc-header-cell { font-weight: 600 !important; text-align: center; }

    .matricula-badge {
      font-size: 11px; font-family: monospace;
      background: #EEF4EE; color: var(--color-primary);
      padding: 3px 8px; border-radius: 4px;
    }

    .setor-chip {
      font-size: 12px; padding: 3px 10px;
      background: #F0F4F0; color: var(--color-text);
      border-radius: 10px; border: 1px solid #D0DDD0;
    }

    .badge-num  { font-weight: 600; }
    .badge-alert {
      background: #FDEDEC; color: var(--color-danger);
      font-weight: 700; padding: 2px 8px;
      border-radius: 10px; font-size: 12px;
    }

    .perc-wrap {
      display: flex; flex-direction: column; gap: 3px;
      min-width: 90px;
    }
    .perc-ok  { font-weight: 700; font-size: 13px; color: #27AE60; }
    .perc-bad { font-weight: 700; font-size: 13px; color: var(--color-danger); }
    .perc-bar-bg {
      height: 4px; background: #E0E8E0; border-radius: 2px; overflow: hidden;
    }
    .perc-bar-fill {
      height: 100%; border-radius: 2px;
      transition: width 0.4s ease;
    }

    .chip-regular {
      background: #D4EDDA; color: #155724;
      font-size: 11px; font-weight: 600; padding: 3px 10px;
      border-radius: 10px; text-transform: uppercase; letter-spacing: 0.5px;
    }
    .chip-irregular {
      background: #F8D7DA; color: #721C24;
      font-size: 11px; font-weight: 600; padding: 3px 10px;
      border-radius: 10px; text-transform: uppercase; letter-spacing: 0.5px;
    }

    .row-irregular { background-color: #FFF9F9 !important; }

    /* ---- TOTAIS ---- */
    .totais-section {
      background: white;
      border-radius: 8px;
      padding: 20px;
      margin-top: 20px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.07);
    }
    .totais-header {
      display: flex; align-items: center; gap: 8px;
      font-size: 15px; font-weight: 600;
      color: var(--color-primary); margin-bottom: 16px;
      padding-bottom: 10px;
      border-bottom: 2px solid var(--color-border);
    }
    .totais-header .material-icons { color: var(--color-accent); }
    .totais-note { font-size: 12px; font-weight: 400; color: var(--color-text-muted); }

    .totais-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
      gap: 12px;
    }

    .totais-card {
      border-radius: 8px; padding: 16px;
      border-top: 4px solid;
      box-shadow: 0 1px 4px rgba(0,0,0,0.06);
    }
    .tc-value { font-size: 28px; font-weight: 700; line-height: 1; }
    .tc-label  { font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; margin-top: 6px; opacity: 0.8; }

    .totais-pres { border-color: #27AE60; background: #F0FBF4; }
    .totais-pres .tc-value { color: #27AE60; }

    .totais-falt { border-color: #C0392B; background: #FDF0EF; }
    .totais-falt .tc-value { color: #C0392B; }

    .totais-fj { border-color: #C97A1A; background: #FFF8EE; }
    .totais-fj .tc-value { color: #C97A1A; }

    .totais-at { border-color: #8E44AD; background: #F9F0FD; }
    .totais-at .tc-value { color: #8E44AD; }

    .totais-fo { border-color: #5A5A5A; background: #F5F5F5; }
    .totais-fo .tc-value { color: #5A5A5A; }

    .totais-he { border-color: #1B5C5A; background: #EEF8F7; }
    .totais-he .tc-value { color: #1B5C5A; }

    .totais-freq { border-color: var(--color-primary); background: #EEF4EE; }
    .totais-freq .tc-value { color: var(--color-primary); }
  `]
})
export class FrequenciaConsolidadaComponent implements OnInit, AfterViewInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns = [
    'matricula','nome','setor',
    'pres','falt','fj','ab','at','fe','lp','lm','fo','he',
    'percFreq','status'
  ];

  dataSource = new MatTableDataSource<FrequenciaConsolidada>();
  allData: FrequenciaConsolidada[] = [];

  setores = ['Operações','Saúde','Administrativo','Manutenção','Logística'];
  searchText = '';
  filterSetor = '';
  filterStatus = '';

  totais: {
    pres: number; falt: number; fj: number; at: number;
    fo: number; he: number; mediaFreq: number;
  } | null = null;

  constructor(private api: ApiService, public cfgSvc: ConfigService) {}

  ngOnInit() {
    // Define o filterPredicate ANTES de carregar os dados
    this.dataSource.filterPredicate = (row: FrequenciaConsolidada, filterJson: string) => {
      try {
        const f = JSON.parse(filterJson);
        const textOk = !f.text ||
          row.nome.toLowerCase().includes(f.text) ||
          row.matricula.toLowerCase().includes(f.text);
        const setorOk = !f.setor || row.setor === f.setor;
        const statusOk = !f.status || row.status === f.status;
        return textOk && setorOk && statusOk;
      } catch {
        return true;
      }
    };

    this.api.getFrequenciaConsolidada().subscribe(data => {
      this.allData = data;
      this.dataSource.data = data;
      this.calcTotais(data);
    });
  }

  ngAfterViewInit() {
    // Vincula paginator e sort após a view inicializar
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  applyFilter() {
    const filterValue = JSON.stringify({
      text: this.searchText.toLowerCase().trim(),
      setor: this.filterSetor,
      status: this.filterStatus
    });
    this.dataSource.filter = filterValue;

    // Recalcula totais com os dados filtrados
    this.calcTotais(this.dataSource.filteredData);

    // Volta para a primeira página ao filtrar
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  clearFilters() {
    this.searchText = '';
    this.filterSetor = '';
    this.filterStatus = '';
    this.applyFilter();
  }

  calcTotais(data: FrequenciaConsolidada[]) {
    if (!data || data.length === 0) {
      this.totais = { pres: 0, falt: 0, fj: 0, at: 0, fo: 0, he: 0, mediaFreq: 0 };
      return;
    }
    this.totais = {
      pres: data.reduce((s, r) => s + r.pres, 0),
      falt: data.reduce((s, r) => s + r.falt, 0),
      fj:   data.reduce((s, r) => s + r.fj, 0),
      at:   data.reduce((s, r) => s + r.at, 0),
      fo:   data.reduce((s, r) => s + r.fo, 0),
      he:   data.reduce((s, r) => s + r.he, 0),
      mediaFreq: data.reduce((s, r) => s + r.percFreq, 0) / data.length
    };
  }

  exportCsv() {
    const rows = this.dataSource.filteredData;
    const header = 'Matrícula,Nome,Setor,Pres,Falt,FJ,AB,AT,FE,LP,LM,FO,HE,%Freq,Status\n';
    const body = rows
      .map(r =>
        `${r.matricula},${r.nome},${r.setor},${r.pres},${r.falt},` +
        `${r.fj},${r.ab},${r.at},${r.fe},${r.lp},${r.lm},${r.fo},${r.he},` +
        `${(r.percFreq * 100).toFixed(2)}%,${r.status}`
      )
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'frequencia-consolidada-2025.csv';
    a.click();
  }
}
