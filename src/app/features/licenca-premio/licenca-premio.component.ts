import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { LicencaPremio } from '../../core/models/index';

@Component({
  selector: 'app-licenca-premio',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatTableModule, MatPaginatorModule,
    MatSortModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule,
    MatIconModule, MatSnackBarModule, MatTooltipModule, MatProgressBarModule],
  template: `
    <div class="page-header">
      <h1 class="page-title"><span class="material-icons">emoji_events</span> Controle de Licença Prêmio</h1>
      @if (auth.canWrite()) {
      <button mat-raised-button style="background:var(--color-primary);color:white" (click)="openForm()">
        <mat-icon>add</mat-icon> Nova Licença Prêmio
      </button>
      }
    </div>

    <!-- STATS -->
    <div class="grid-4 mb-24">
      @for (stat of stats; track stat.label) {
        <div class="stat-card">
          <div class="stat-value" [style.color]="stat.color">{{stat.value}}</div>
          <div class="stat-label">{{stat.label}}</div>
        </div>
      }
    </div>

    <div class="table-container">
      <div class="table-toolbar">
        <mat-form-field appearance="outline" style="width:220px">
          <mat-label>Buscar nome/matrícula</mat-label>
          <input matInput [(ngModel)]="searchText" (input)="applyFilter()">
          <mat-icon matSuffix>search</mat-icon>
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:160px">
          <mat-label>Setor</mat-label>
          <mat-select [(ngModel)]="filterSetor" (selectionChange)="applyFilter()">
            <mat-option value="">Todos</mat-option>
            @for (s of setores; track s) { <mat-option [value]="s">{{s}}</mat-option> }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:140px">
          <mat-label>Status</mat-label>
          <mat-select [(ngModel)]="filterStatus" (selectionChange)="applyFilter()">
            <mat-option value="">Todos</mat-option>
            @for (s of statusList; track s) { <mat-option [value]="s">{{s}}</mat-option> }
          </mat-select>
        </mat-form-field>
        <span class="spacer"></span>
        <button mat-stroked-button (click)="exportCsv()">
          <mat-icon>download</mat-icon> Exportar CSV
        </button>
      </div>

      <table mat-table [dataSource]="dataSource" matSort style="width:100%">
        <ng-container matColumnDef="matricula">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Matrícula</th>
          <td mat-cell *matCellDef="let row">{{row.matricula}}</td>
        </ng-container>
        <ng-container matColumnDef="nome">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Nome</th>
          <td mat-cell *matCellDef="let row"><strong>{{row.nome}}</strong></td>
        </ng-container>
        <ng-container matColumnDef="setor">
          <th mat-header-cell *matHeaderCellDef>Setor</th>
          <td mat-cell *matCellDef="let row">{{row.setor}}</td>
        </ng-container>
        <ng-container matColumnDef="quinquenio">
          <th mat-header-cell *matHeaderCellDef>Quinquênio</th>
          <td mat-cell *matCellDef="let row">{{row.quinquenio}}</td>
        </ng-container>
        <ng-container matColumnDef="periodoRef">
          <th mat-header-cell *matHeaderCellDef>Período Ref.</th>
          <td mat-cell *matCellDef="let row">{{row.periodoRef}}</td>
        </ng-container>
        <ng-container matColumnDef="dataDireito">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Data Direito</th>
          <td mat-cell *matCellDef="let row">{{row.dataDireito | date:'dd/MM/yyyy'}}</td>
        </ng-container>
        <ng-container matColumnDef="diasDireito">
          <th mat-header-cell *matHeaderCellDef>Direito (d)</th>
          <td mat-cell *matCellDef="let row" style="font-weight:600;color:var(--color-accent)">{{row.diasDireito}}</td>
        </ng-container>
        <ng-container matColumnDef="dataInicio">
          <th mat-header-cell *matHeaderCellDef>Início</th>
          <td mat-cell *matCellDef="let row">{{row.dataInicio ? (row.dataInicio | date:'dd/MM/yyyy') : '-'}}</td>
        </ng-container>
        <ng-container matColumnDef="dataFim">
          <th mat-header-cell *matHeaderCellDef>Fim</th>
          <td mat-cell *matCellDef="let row">{{row.dataFim ? (row.dataFim | date:'dd/MM/yyyy') : '-'}}</td>
        </ng-container>
        <ng-container matColumnDef="diasGozados">
          <th mat-header-cell *matHeaderCellDef>Gozados</th>
          <td mat-cell *matCellDef="let row">{{row.diasGozados}}d</td>
        </ng-container>
        <ng-container matColumnDef="diasRestantes">
          <th mat-header-cell *matHeaderCellDef>Restantes</th>
          <td mat-cell *matCellDef="let row" [style.color]="row.diasRestantes < 0 ? 'var(--color-danger)' : 'var(--color-success)'" style="font-weight:700">
            {{row.diasRestantes}}d
          </td>
        </ng-container>
        <ng-container matColumnDef="progresso">
          <th mat-header-cell *matHeaderCellDef>Progresso</th>
          <td mat-cell *matCellDef="let row" style="min-width:100px">
            <mat-progress-bar mode="determinate"
              [value]="row.diasDireito > 0 ? (row.diasGozados / row.diasDireito * 100) : 0"
              color="primary">
            </mat-progress-bar>
            <span style="font-size:10px;color:var(--color-text-muted)">
              {{row.diasDireito > 0 ? (row.diasGozados / row.diasDireito * 100 | number:'1.0-0') : 0}}%
            </span>
          </td>
        </ng-container>
        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef>Status</th>
          <td mat-cell *matCellDef="let row">
            <span [class]="'status-chip ' + getStatusClass(row.status)">{{row.status}}</span>
          </td>
        </ng-container>
        <ng-container matColumnDef="acoes">
          <th mat-header-cell *matHeaderCellDef>Ações</th>
          <td mat-cell *matCellDef="let row">
            @if (auth.canWrite()) {<button mat-icon-button (click)="editLicenca(row)" matTooltip="Editar"><mat-icon>edit</mat-icon></button>}
            @if (auth.canDelete()) {<button mat-icon-button color="warn" (click)="deleteLicenca(row)" matTooltip="Excluir"><mat-icon>delete</mat-icon></button>}
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"
            [class.warning-row]="row.status === 'Disponível'"></tr>
      </table>
      <mat-paginator [pageSizeOptions]="[5,10,25]" showFirstLastButtons></mat-paginator>
    </div>

    @if (showForm) {
      <div class="modal-overlay" (click)="closeForm()">
        <div class="modal-box" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>{{editingId ? 'Editar' : 'Nova'}} Licença Prêmio</h2>
            <button mat-icon-button (click)="closeForm()"><mat-icon>close</mat-icon></button>
          </div>
          <div class="modal-body">
            <form [formGroup]="form">
              <div class="grid-2">
                <mat-form-field appearance="outline">
                  <mat-label>Matrícula *</mat-label>
                  <input matInput formControlName="matricula">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Nome *</mat-label>
                  <input matInput formControlName="nome">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Setor</mat-label>
                  <mat-select formControlName="setor">
                    @for (s of setores; track s) { <mat-option [value]="s">{{s}}</mat-option> }
                  </mat-select>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Data Admissão</mat-label>
                  <input matInput type="date" formControlName="dataAdmissao">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Quinquênio</mat-label>
                  <mat-select formControlName="quinquenio">
                    <mat-option value="1º">1º</mat-option>
                    <mat-option value="2º">2º</mat-option>
                    <mat-option value="3º">3º</mat-option>
                    <mat-option value="4º">4º</mat-option>
                  </mat-select>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Período Ref.</mat-label>
                  <input matInput formControlName="periodoRef" placeholder="ex: 2015-2020">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Data de Direito</mat-label>
                  <input matInput type="date" formControlName="dataDireito">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Dias de Direito</mat-label>
                  <input matInput type="number" formControlName="diasDireito">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Status</mat-label>
                  <mat-select formControlName="status">
                    @for (s of statusList; track s) { <mat-option [value]="s">{{s}}</mat-option> }
                  </mat-select>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Data Início Gozo</mat-label>
                  <input matInput type="date" formControlName="dataInicio" (change)="calcDias()">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Data Fim Gozo</mat-label>
                  <input matInput type="date" formControlName="dataFim" (change)="calcDias()">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Dias Gozados (calculado)</mat-label>
                  <input matInput formControlName="diasGozados" readonly>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Dias Restantes (calculado)</mat-label>
                  <input matInput formControlName="diasRestantes" readonly>
                </mat-form-field>
              </div>
              <mat-form-field appearance="outline" style="width:100%">
                <mat-label>Observações</mat-label>
                <textarea matInput formControlName="observacoes" rows="2"></textarea>
              </mat-form-field>
            </form>
          </div>
          <div class="modal-footer">
            <button mat-button (click)="closeForm()">Cancelar</button>
            <button mat-raised-button style="background:var(--color-primary);color:white" (click)="save()">Salvar</button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .modal-overlay { position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:1000;display:flex;align-items:center;justify-content:center; }
    .modal-box { background:white;border-radius:8px;width:760px;max-width:95vw;max-height:90vh;display:flex;flex-direction:column; }
    .modal-header { display:flex;align-items:center;justify-content:space-between;padding:16px 20px;border-bottom:1px solid #e0e0e0; }
    .modal-header h2 { margin:0;font-size:18px;color:var(--color-primary); }
    .modal-body { flex:1;overflow-y:auto;padding:20px; }
    .modal-footer { padding:12px 20px;border-top:1px solid #e0e0e0;display:flex;justify-content:flex-end;gap:8px; }
  `]
})
export class LicencaPremioComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns = ['matricula','nome','setor','quinquenio','periodoRef','dataDireito','diasDireito','dataInicio','dataFim','diasGozados','diasRestantes','progresso','status','acoes'];
  dataSource = new MatTableDataSource<LicencaPremio>();
  setores = ['Operações','Saúde','Administrativo','Manutenção','Logística'];
  statusList = ['Concluído','Disponível','Parcial','Futuro'];
  searchText = ''; filterSetor = ''; filterStatus = '';
  showForm = false; editingId: number | null = null;
  form!: FormGroup;
  stats: { label: string; value: number; color: string }[] = [];

  constructor(private api: ApiService, private fb: FormBuilder, private snack: MatSnackBar, public auth: AuthService) {}

  ngOnInit() {
    this.loadData();
    this.buildForm();
    this.dataSource.filterPredicate = (data: LicencaPremio, filter: string) => {
      const f = JSON.parse(filter);
      return (!f.text || data.nome.toLowerCase().includes(f.text) || data.matricula.toLowerCase().includes(f.text))
        && (!f.setor || data.setor === f.setor)
        && (!f.status || data.status === f.status);
    };
  }

  loadData() {
    this.api.getLicencasPremio().subscribe(data => {
      this.dataSource.data = data;
      this.stats = [
        { label: 'Total Registros', value: data.length, color: 'var(--color-primary)' },
        { label: 'Disponíveis', value: data.filter(l => l.status === 'Disponível').length, color: 'var(--color-accent)' },
        { label: 'Em Gozo (Parcial)', value: data.filter(l => l.status === 'Parcial').length, color: 'var(--color-warning)' },
        { label: 'Concluídas', value: data.filter(l => l.status === 'Concluído').length, color: 'var(--color-success)' }
      ];
      setTimeout(() => { this.dataSource.paginator = this.paginator; this.dataSource.sort = this.sort; });
    });
  }

  applyFilter() {
    this.dataSource.filter = JSON.stringify({ text: this.searchText.toLowerCase(), setor: this.filterSetor, status: this.filterStatus });
  }

  buildForm(data?: LicencaPremio) {
    this.form = this.fb.group({
      matricula: [data?.matricula || '', Validators.required],
      nome: [data?.nome || '', Validators.required],
      setor: [data?.setor || ''],
      dataAdmissao: [data?.dataAdmissao || ''],
      quinquenio: [data?.quinquenio || '1º'],
      periodoRef: [data?.periodoRef || ''],
      dataDireito: [data?.dataDireito || ''],
      diasDireito: [data?.diasDireito || 90],
      dataInicio: [data?.dataInicio || null],
      dataFim: [data?.dataFim || null],
      diasGozados: [data?.diasGozados || 0],
      diasRestantes: [data?.diasRestantes || 90],
      status: [data?.status || 'Disponível'],
      observacoes: [data?.observacoes || '']
    });
  }

  calcDias() {
    const inicio = this.form.get('dataInicio')?.value;
    const fim = this.form.get('dataFim')?.value;
    const direito = this.form.get('diasDireito')?.value || 90;
    if (inicio && fim) {
      const d1 = new Date(inicio); const d2 = new Date(fim);
      const gozados = Math.ceil((d2.getTime() - d1.getTime()) / 86400000) + 1;
      this.form.patchValue({ diasGozados: gozados, diasRestantes: direito - gozados });
    }
  }

  getStatusClass(status: string): string {
    const map: { [k: string]: string } = {
      'Disponível': 'status-ativo', 'Parcial': 'status-licenca',
      'Concluído': 'status-desligado', 'Futuro': 'status-ferias'
    };
    return map[status] || 'status-ativo';
  }

  openForm() { this.editingId = null; this.buildForm(); this.showForm = true; }
  editLicenca(l: LicencaPremio) { this.editingId = l.id; this.buildForm(l); this.showForm = true; }
  closeForm() { this.showForm = false; }

  save() {
    if (!this.auth.canWrite()) return;
    const v = this.form.value;
    if (this.editingId) {
      this.api.updateLicencaPremio(this.editingId, { ...v, id: this.editingId }).subscribe(() => {
        this.snack.open('Licença Prêmio atualizada!', '', { duration: 2000 }); this.loadData(); this.closeForm();
      });
    } else {
      this.api.createLicencaPremio(v).subscribe(() => {
        this.snack.open('Licença Prêmio registrada!', '', { duration: 2000 }); this.loadData(); this.closeForm();
      });
    }
  }

  deleteLicenca(l: LicencaPremio) {
    if (!this.auth.canDelete()) return;
    if (confirm(`Excluir licença de ${l.nome}?`)) {
      this.api.deleteLicencaPremio(l.id).subscribe(() => { this.snack.open('Excluído!', '', { duration: 2000 }); this.loadData(); });
    }
  }

  exportCsv() {
    const rows = this.dataSource.filteredData;
    const csv = 'Matrícula,Nome,Setor,Quinquênio,Período,Direito,Gozados,Restantes,Status\n' +
      rows.map(r => `${r.matricula},${r.nome},${r.setor},${r.quinquenio},${r.periodoRef},${r.diasDireito},${r.diasGozados},${r.diasRestantes},${r.status}`).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'licenca-premio.csv'; a.click();
  }
}
