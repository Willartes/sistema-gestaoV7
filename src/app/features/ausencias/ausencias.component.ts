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
import { MatChipsModule } from '@angular/material/chips';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { Ausencia, Configuracoes } from '../../core/models/index';

@Component({
  selector: 'app-ausencias',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatTableModule, MatPaginatorModule,
    MatSortModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule,
    MatIconModule, MatSnackBarModule, MatTooltipModule, MatChipsModule],
  template: `
    <div class="page-header">
      <h1 class="page-title"><span class="material-icons">event_busy</span> Registro de Ausências</h1>
      @if (auth.canWrite()) {
      <button mat-raised-button style="background:var(--color-primary);color:white" (click)="openForm()">
        <mat-icon>add</mat-icon> Nova Ausência
      </button>
      }
    </div>

    <!-- STATS CARDS -->
    <div class="grid-4 mb-24">
      <div class="stat-card">
        <div class="stat-value">{{total}}</div>
        <div class="stat-label">Total Ausências</div>
      </div>
      <div class="stat-card">
        <div class="stat-value" style="color:var(--color-success)">{{aprovadas}}</div>
        <div class="stat-label">Aprovadas</div>
      </div>
      <div class="stat-card">
        <div class="stat-value" style="color:var(--color-warning)">{{pendentes}}</div>
        <div class="stat-label">Pendentes</div>
      </div>
      <div class="stat-card">
        <div class="stat-value" style="color:var(--color-danger)">{{reprovadas}}</div>
        <div class="stat-label">Reprovadas</div>
      </div>
    </div>

    <div class="table-container">
      <div class="table-toolbar">
        <mat-form-field appearance="outline" style="width:200px">
          <mat-label>Buscar nome/matrícula</mat-label>
          <input matInput [(ngModel)]="searchText" (input)="applyFilter()">
          <mat-icon matSuffix>search</mat-icon>
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:180px">
          <mat-label>Tipo Ausência</mat-label>
          <mat-select [(ngModel)]="filterTipo" (selectionChange)="applyFilter()">
            <mat-option value="">Todos</mat-option>
            @for (t of tiposAusencia; track t) {
              <mat-option [value]="t">{{t}}</mat-option>
            }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:150px">
          <mat-label>Status Aprovação</mat-label>
          <mat-select [(ngModel)]="filterStatus" (selectionChange)="applyFilter()">
            <mat-option value="">Todos</mat-option>
            <mat-option value="Registrado">Registrado</mat-option>
            <mat-option value="Aprovado">Aprovado</mat-option>
            <mat-option value="Reprovado">Reprovado</mat-option>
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
        <ng-container matColumnDef="tipoAusencia">
          <th mat-header-cell *matHeaderCellDef>Tipo</th>
          <td mat-cell *matCellDef="let row">
            <span [class]="'status-chip ' + getTipoClass(row.tipoAusencia)">{{row.tipoAusencia}}</span>
          </td>
        </ng-container>
        <ng-container matColumnDef="dataInicio">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Início</th>
          <td mat-cell *matCellDef="let row">{{row.dataInicio | date:'dd/MM/yyyy'}}</td>
        </ng-container>
        <ng-container matColumnDef="dataFim">
          <th mat-header-cell *matHeaderCellDef>Fim</th>
          <td mat-cell *matCellDef="let row">{{row.dataFim | date:'dd/MM/yyyy'}}</td>
        </ng-container>
        <ng-container matColumnDef="dias">
          <th mat-header-cell *matHeaderCellDef>Dias</th>
          <td mat-cell *matCellDef="let row" style="font-weight:600">{{row.dias}}</td>
        </ng-container>
        <ng-container matColumnDef="horas">
          <th mat-header-cell *matHeaderCellDef>Horas</th>
          <td mat-cell *matCellDef="let row">{{row.horas}}h</td>
        </ng-container>
        <ng-container matColumnDef="documento">
          <th mat-header-cell *matHeaderCellDef>Documento</th>
          <td mat-cell *matCellDef="let row">{{row.documento}}</td>
        </ng-container>
        <ng-container matColumnDef="statusAprovacao">
          <th mat-header-cell *matHeaderCellDef>Status</th>
          <td mat-cell *matCellDef="let row">
            <span [class]="'status-chip ' + getStatusClass(row.statusAprovacao)">
              {{row.statusAprovacao}}
            </span>
          </td>
        </ng-container>
        <ng-container matColumnDef="acoes">
          <th mat-header-cell *matHeaderCellDef>Ações</th>
          <td mat-cell *matCellDef="let row">
            @if (auth.canApprove()) {
            <button mat-icon-button (click)="aprovar(row)" [disabled]="row.statusAprovacao !== 'Registrado'"
              matTooltip="Aprovar" style="color:var(--color-success)">
              <mat-icon>check_circle</mat-icon>
            </button>
            }
            @if (auth.canApprove()) {
            <button mat-icon-button (click)="reprovar(row)" [disabled]="row.statusAprovacao !== 'Registrado'"
              matTooltip="Reprovar" style="color:var(--color-danger)">
              <mat-icon>cancel</mat-icon>
            </button>
            }
            @if (auth.canWrite()) {
            <button mat-icon-button (click)="editAusencia(row)" matTooltip="Editar">
              <mat-icon>edit</mat-icon>
            </button>
            }
            @if (auth.canDelete()) {<button mat-icon-button color="warn" (click)="deleteAusencia(row)" matTooltip="Excluir">
              <mat-icon>delete</mat-icon>
            </button>}
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"
            [class.warning-row]="row.statusAprovacao === 'Registrado'"
            [class.danger-row]="row.statusAprovacao === 'Reprovado'"></tr>
      </table>
      <mat-paginator [pageSizeOptions]="[5,10,25]" showFirstLastButtons></mat-paginator>
    </div>

    <!-- FORM MODAL -->
    @if (showForm) {
      <div class="modal-overlay" (click)="closeForm()">
        <div class="modal-box" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>{{editingId ? 'Editar' : 'Nova'}} Ausência</h2>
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
                  <mat-label>Tipo Ausência *</mat-label>
                  <mat-select formControlName="tipoAusencia">
                    @for (t of tiposAusencia; track t) { <mat-option [value]="t">{{t}}</mat-option> }
                  </mat-select>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Data Início *</mat-label>
                  <input matInput type="date" formControlName="dataInicio" (change)="calcDias()">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Data Fim *</mat-label>
                  <input matInput type="date" formControlName="dataFim" (change)="calcDias()">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Dias (calculado)</mat-label>
                  <input matInput formControlName="dias" readonly>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Horas (calculado)</mat-label>
                  <input matInput formControlName="horas" readonly>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Documento</mat-label>
                  <input matInput formControlName="documento">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Nº Documento</mat-label>
                  <input matInput formControlName="numeroDocumento">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Status Aprovação</mat-label>
                  <mat-select formControlName="statusAprovacao">
                    <mat-option value="Registrado">Registrado</mat-option>
                    <mat-option value="Aprovado">Aprovado</mat-option>
                    <mat-option value="Reprovado">Reprovado</mat-option>
                  </mat-select>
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
            <button mat-raised-button style="background:var(--color-primary);color:white" (click)="save()" [disabled]="form.invalid">
              Salvar
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .modal-overlay { position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:1000;display:flex;align-items:center;justify-content:center; }
    .modal-box { background:white;border-radius:8px;width:750px;max-width:95vw;max-height:90vh;display:flex;flex-direction:column; }
    .modal-header { display:flex;align-items:center;justify-content:space-between;padding:16px 20px;border-bottom:1px solid #e0e0e0; }
    .modal-header h2 { margin:0;font-size:18px;color:var(--color-primary); }
    .modal-body { flex:1;overflow-y:auto;padding:20px; }
    .modal-footer { padding:12px 20px;border-top:1px solid #e0e0e0;display:flex;justify-content:flex-end;gap:8px; }
  `]
})
export class AusenciasComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns = ['matricula','nome','setor','tipoAusencia','dataInicio','dataFim','dias','horas','documento','statusAprovacao','acoes'];
  dataSource = new MatTableDataSource<Ausencia>();
  config: Configuracoes | null = null;
  searchText = ''; filterTipo = ''; filterStatus = '';
  showForm = false; editingId: number | null = null;
  form!: FormGroup;
  total = 0; aprovadas = 0; pendentes = 0; reprovadas = 0;

  tiposAusencia = ['Atestado','Falta Justificada','Abonada','Licença Médica','Falta Injustificada','Licença Nojo','Licença Gala'];
  setores = ['Operações','Saúde','Administrativo','Manutenção','Logística'];

  constructor(private api: ApiService, private fb: FormBuilder, private snack: MatSnackBar, public auth: AuthService) {}

  ngOnInit() {
    this.api.getConfiguracoes().subscribe(c => this.config = c);
    this.loadData();
    this.buildForm();
    this.dataSource.filterPredicate = (data: Ausencia, filter: string) => {
      const f = JSON.parse(filter);
      return (!f.text || data.nome.toLowerCase().includes(f.text) || data.matricula.toLowerCase().includes(f.text))
        && (!f.tipo || data.tipoAusencia === f.tipo)
        && (!f.status || data.statusAprovacao === f.status);
    };
  }

  loadData() {
    this.api.getAusencias().subscribe(data => {
      this.dataSource.data = data;
      this.total = data.length;
      this.aprovadas = data.filter(a => a.statusAprovacao === 'Aprovado').length;
      this.pendentes = data.filter(a => a.statusAprovacao === 'Registrado').length;
      this.reprovadas = data.filter(a => a.statusAprovacao === 'Reprovado').length;
      setTimeout(() => { this.dataSource.paginator = this.paginator; this.dataSource.sort = this.sort; });
    });
  }

  applyFilter() {
    this.dataSource.filter = JSON.stringify({ text: this.searchText.toLowerCase(), tipo: this.filterTipo, status: this.filterStatus });
  }

  buildForm(data?: Ausencia) {
    this.form = this.fb.group({
      matricula: [data?.matricula || '', Validators.required],
      nome: [data?.nome || '', Validators.required],
      setor: [data?.setor || ''],
      tipoAusencia: [data?.tipoAusencia || 'Atestado', Validators.required],
      dataInicio: [data?.dataInicio || '', Validators.required],
      dataFim: [data?.dataFim || '', Validators.required],
      dias: [data?.dias || 0],
      horas: [data?.horas || 0],
      documento: [data?.documento || ''],
      numeroDocumento: [data?.numeroDocumento || ''],
      observacoes: [data?.observacoes || ''],
      statusAprovacao: [data?.statusAprovacao || 'Registrado']
    });
  }

  calcDias() {
    const inicio = this.form.get('dataInicio')?.value;
    const fim = this.form.get('dataFim')?.value;
    if (inicio && fim) {
      const d1 = new Date(inicio); const d2 = new Date(fim);
      const dias = Math.ceil((d2.getTime() - d1.getTime()) / 86400000) + 1;
      const horas = dias * (this.config?.cargaHorariaDiaria || 8);
      this.form.patchValue({ dias, horas });
    }
  }

  getTipoClass(tipo: string): string {
    if (tipo.includes('Injust')) return 'status-afastado';
    if (tipo.includes('Just') || tipo.includes('Abonada')) return 'status-licenca';
    if (tipo.includes('Médica') || tipo.includes('Atestado')) return 'status-ferias';
    return 'status-ativo';
  }

  getStatusClass(status: string): string {
    if (status === 'Aprovado') return 'status-ativo';
    if (status === 'Reprovado') return 'status-afastado';
    return 'status-licenca';
  }

  openForm() { this.editingId = null; this.buildForm(); this.showForm = true; }
  editAusencia(a: Ausencia) { this.editingId = a.id; this.buildForm(a); this.showForm = true; }
  closeForm() { this.showForm = false; }

  aprovar(a: Ausencia) {
    if (!this.auth.canApprove()) return;
    this.api.updateAusencia(a.id, { ...a, statusAprovacao: 'Aprovado' }).subscribe(() => {
      this.snack.open('Ausência aprovada!', '', { duration: 2000 }); this.loadData();
    });
  }

  reprovar(a: Ausencia) {
    if (!this.auth.canApprove()) return;
    this.api.updateAusencia(a.id, { ...a, statusAprovacao: 'Reprovado' }).subscribe(() => {
      this.snack.open('Ausência reprovada!', '', { duration: 2000 }); this.loadData();
    });
  }

  save() {
    if (!this.auth.canWrite()) return;
    if (this.form.invalid) return;
    const v = this.form.value;
    if (this.editingId) {
      this.api.updateAusencia(this.editingId, { ...v, id: this.editingId }).subscribe(() => {
        this.snack.open('Atualizado!', '', { duration: 2000 }); this.loadData(); this.closeForm();
      });
    } else {
      this.api.createAusencia(v).subscribe(() => {
        this.snack.open('Ausência registrada!', '', { duration: 2000 }); this.loadData(); this.closeForm();
      });
    }
  }

  deleteAusencia(a: Ausencia) {
    if (!this.auth.canDelete()) return;
    if (confirm(`Excluir ausência de ${a.nome}?`)) {
      this.api.deleteAusencia(a.id).subscribe(() => { this.snack.open('Excluído!', '', { duration: 2000 }); this.loadData(); });
    }
  }

  exportCsv() {
    const rows = this.dataSource.filteredData;
    const csv = 'Matrícula,Nome,Setor,Tipo,Início,Fim,Dias,Horas,Documento,Status\n' +
      rows.map(r => `${r.matricula},${r.nome},${r.setor},${r.tipoAusencia},${r.dataInicio},${r.dataFim},${r.dias},${r.horas},${r.documento},${r.statusAprovacao}`).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'ausencias.csv'; a.click();
  }
}
