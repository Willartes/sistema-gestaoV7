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
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { Colaborador, Configuracoes } from '../../core/models/index';

@Component({
  selector: 'app-colaboradores',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatTableModule, MatPaginatorModule,
    MatSortModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule,
    MatIconModule, MatDialogModule, MatCardModule, MatChipsModule, MatSnackBarModule, MatTooltipModule],
  template: `
    <div class="page-header">
      <h1 class="page-title"><span class="material-icons">people</span> Colaboradores</h1>
      @if (auth.canWrite()) {
      <button mat-raised-button style="background:var(--color-primary);color:white" (click)="openForm()">
        <mat-icon>add</mat-icon> Novo Colaborador
      </button>
      }
    </div>

    <!-- FILTERS -->
    <div class="table-container">
      <div class="table-toolbar">
        <mat-form-field appearance="outline" style="width:200px">
          <mat-label>Buscar nome/matrícula</mat-label>
          <input matInput [(ngModel)]="searchText" (input)="applyFilter()" placeholder="Ex: João...">
          <mat-icon matSuffix>search</mat-icon>
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:160px">
          <mat-label>Setor</mat-label>
          <mat-select [(ngModel)]="filterSetor" (selectionChange)="applyFilter()">
            <mat-option value="">Todos</mat-option>
            @for (s of config?.setores || []; track s) {
              <mat-option [value]="s">{{s}}</mat-option>
            }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:160px">
          <mat-label>Status</mat-label>
          <mat-select [(ngModel)]="filterStatus" (selectionChange)="applyFilter()">
            <mat-option value="">Todos</mat-option>
            @for (s of config?.statusColaborador || []; track s) {
              <mat-option [value]="s">{{s}}</mat-option>
            }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:200px">
          <mat-label>Cargo</mat-label>
          <mat-select [(ngModel)]="filterCargo" (selectionChange)="applyFilter()">
            <mat-option value="">Todos</mat-option>
            @for (c of config?.cargos || []; track c) {
              <mat-option [value]="c">{{c}}</mat-option>
            }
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
        <ng-container matColumnDef="nomeCompleto">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Nome</th>
          <td mat-cell *matCellDef="let row"><strong>{{row.nomeCompleto}}</strong></td>
        </ng-container>
        <ng-container matColumnDef="cargo">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Cargo</th>
          <td mat-cell *matCellDef="let row">{{row.cargo}}</td>
        </ng-container>
        <ng-container matColumnDef="setor">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Setor</th>
          <td mat-cell *matCellDef="let row">{{row.setor}}</td>
        </ng-container>
        <ng-container matColumnDef="tipoContrato">
          <th mat-header-cell *matHeaderCellDef>Tipo Contrato</th>
          <td mat-cell *matCellDef="let row">{{row.tipoContrato}}</td>
        </ng-container>
        <ng-container matColumnDef="dataAdmissao">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Admissão</th>
          <td mat-cell *matCellDef="let row">{{row.dataAdmissao | date:'dd/MM/yyyy'}}</td>
        </ng-container>
        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef>Status</th>
          <td mat-cell *matCellDef="let row">
            <span [class]="'status-chip status-' + row.status.toLowerCase().replace('é','e').replace('ê','e')">
              {{row.status}}
            </span>
          </td>
        </ng-container>
        <ng-container matColumnDef="acoes">
          <th mat-header-cell *matHeaderCellDef>Ações</th>
          <td mat-cell *matCellDef="let row">
            @if (auth.canWrite()) {
            <button mat-icon-button (click)="editColaborador(row)" matTooltip="Editar">
              <mat-icon>edit</mat-icon>
            </button>
            }
            @if (auth.canDelete()) {
            <button mat-icon-button color="warn" (click)="deleteColaborador(row)" matTooltip="Excluir">
              <mat-icon>delete</mat-icon>
            </button>
            }
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
      </table>

      <mat-paginator [pageSizeOptions]="[5,10,25]" showFirstLastButtons></mat-paginator>
    </div>

    <!-- FORM MODAL -->
    @if (showForm) {
      <div class="modal-overlay" (click)="closeForm()">
        <div class="modal-box" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>{{editingId ? 'Editar' : 'Novo'}} Colaborador</h2>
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
                  <mat-label>Nome Completo *</mat-label>
                  <input matInput formControlName="nomeCompleto">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>CPF *</mat-label>
                  <input matInput formControlName="cpf" placeholder="000.000.000-00">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Data Nascimento *</mat-label>
                  <input matInput type="date" formControlName="dataNascimento">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Cargo *</mat-label>
                  <mat-select formControlName="cargo">
                    @for (c of config?.cargos || []; track c) {
                      <mat-option [value]="c">{{c}}</mat-option>
                    }
                  </mat-select>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Setor *</mat-label>
                  <mat-select formControlName="setor">
                    @for (s of config?.setores || []; track s) {
                      <mat-option [value]="s">{{s}}</mat-option>
                    }
                  </mat-select>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Data Admissão *</mat-label>
                  <input matInput type="date" formControlName="dataAdmissao">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Tipo Contrato *</mat-label>
                  <mat-select formControlName="tipoContrato">
                    @for (t of tiposContrato; track t) {
                      <mat-option [value]="t">{{t}}</mat-option>
                    }
                  </mat-select>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Status</mat-label>
                  <mat-select formControlName="status">
                    @for (s of config?.statusColaborador || []; track s) {
                      <mat-option [value]="s">{{s}}</mat-option>
                    }
                  </mat-select>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Telefone</mat-label>
                  <input matInput formControlName="telefone">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Email</mat-label>
                  <input matInput type="email" formControlName="email">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Gestor Direto</mat-label>
                  <input matInput formControlName="gestorDireto">
                </mat-form-field>
              </div>
              <mat-form-field appearance="outline" style="width:100%">
                <mat-label>Endereço</mat-label>
                <input matInput formControlName="endereco">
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
    .modal-box { background:white;border-radius:8px;width:700px;max-width:95vw;max-height:90vh;display:flex;flex-direction:column; }
    .modal-header { display:flex;align-items:center;justify-content:space-between;padding:16px 20px;border-bottom:1px solid #e0e0e0; }
    .modal-header h2 { margin:0;font-size:18px;color:var(--color-primary); }
    .modal-body { flex:1;overflow-y:auto;padding:20px; }
    .modal-footer { padding:12px 20px;border-top:1px solid #e0e0e0;display:flex;justify-content:flex-end;gap:8px; }
  `]
})
export class ColaboradoresComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns = ['matricula','nomeCompleto','cargo','setor','tipoContrato','dataAdmissao','status','acoes'];
  dataSource = new MatTableDataSource<Colaborador>();
  config: Configuracoes | null = null;
  searchText = '';
  filterSetor = '';
  filterStatus = '';
  filterCargo = '';
  showForm = false;
  editingId: number | null = null;
  tiposContrato = ['CLT','Estatutário','Temporário','Comissionado','Estagiário'];
  form!: FormGroup;

  constructor(private api: ApiService, private fb: FormBuilder, private snack: MatSnackBar, public auth: AuthService) {}

  ngOnInit() {
    this.loadConfig();
    this.loadData();
    this.buildForm();
    this.dataSource.filterPredicate = (data: Colaborador, filter: string) => {
      const f = JSON.parse(filter);
      const textMatch = !f.text || data.nomeCompleto.toLowerCase().includes(f.text) || data.matricula.toLowerCase().includes(f.text);
      const setorMatch = !f.setor || data.setor === f.setor;
      const statusMatch = !f.status || data.status === f.status;
      const cargoMatch = !f.cargo || data.cargo === f.cargo;
      return textMatch && setorMatch && statusMatch && cargoMatch;
    };
  }

  loadConfig() { this.api.getConfiguracoes().subscribe(c => this.config = c); }
  loadData() {
    this.api.getColaboradores().subscribe(data => {
      this.dataSource.data = data;
      setTimeout(() => { this.dataSource.paginator = this.paginator; this.dataSource.sort = this.sort; });
    });
  }

  applyFilter() {
    this.dataSource.filter = JSON.stringify({
      text: this.searchText.toLowerCase(),
      setor: this.filterSetor,
      status: this.filterStatus,
      cargo: this.filterCargo
    });
  }

  buildForm(data?: Colaborador) {
    this.form = this.fb.group({
      matricula: [data?.matricula || '', Validators.required],
      nomeCompleto: [data?.nomeCompleto || '', Validators.required],
      cpf: [data?.cpf || '', Validators.required],
      dataNascimento: [data?.dataNascimento || '', Validators.required],
      cargo: [data?.cargo || '', Validators.required],
      setor: [data?.setor || '', Validators.required],
      dataAdmissao: [data?.dataAdmissao || '', Validators.required],
      tipoContrato: [data?.tipoContrato || 'CLT', Validators.required],
      status: [data?.status || 'Ativo', Validators.required],
      telefone: [data?.telefone || ''],
      email: [data?.email || '', Validators.email],
      endereco: [data?.endereco || ''],
      gestorDireto: [data?.gestorDireto || '']
    });
  }

  openForm() { this.editingId = null; this.buildForm(); this.showForm = true; }
  editColaborador(c: Colaborador) { this.editingId = c.id; this.buildForm(c); this.showForm = true; }
  closeForm() { this.showForm = false; }

  save() {
    if (!this.auth.canWrite()) return;
    if (this.form.invalid) return;
    const v = this.form.value;
    if (this.editingId) {
      this.api.updateColaborador(this.editingId, { ...v, id: this.editingId }).subscribe(() => {
        this.snack.open('Colaborador atualizado!', '', { duration: 2000 });
        this.loadData(); this.closeForm();
      });
    } else {
      this.api.createColaborador(v).subscribe(() => {
        this.snack.open('Colaborador criado!', '', { duration: 2000 });
        this.loadData(); this.closeForm();
      });
    }
  }

  deleteColaborador(c: Colaborador) {
    if (!this.auth.canDelete()) return;
    if (confirm(`Excluir ${c.nomeCompleto}?`)) {
      this.api.deleteColaborador(c.id).subscribe(() => {
        this.snack.open('Excluído!', '', { duration: 2000 });
        this.loadData();
      });
    }
  }

  exportCsv() {
    const rows = this.dataSource.filteredData;
    const header = 'Matrícula,Nome,Cargo,Setor,Tipo Contrato,Admissão,Status\n';
    const csv = header + rows.map(r => `${r.matricula},${r.nomeCompleto},${r.cargo},${r.setor},${r.tipoContrato},${r.dataAdmissao},${r.status}`).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'colaboradores.csv'; a.click();
  }
}
