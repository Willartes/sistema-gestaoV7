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
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { Contrato } from '../../core/models/index';

@Component({
  selector: 'app-contratos',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatTableModule, MatPaginatorModule,
    MatSortModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule,
    MatIconModule, MatSnackBarModule, MatTooltipModule],
  template: `
    <div class="page-header">
      <h1 class="page-title"><span class="material-icons">description</span> Gestão de Contratos</h1>
      @if (auth.canWrite()) {
      <button mat-raised-button style="background:var(--color-primary);color:white" (click)="openForm()">
        <mat-icon>add</mat-icon> Novo Contrato
      </button>
      }
    </div>

    <div class="table-container">
      <div class="table-toolbar">
        <mat-form-field appearance="outline" style="width:200px">
          <mat-label>Buscar nome/matrícula</mat-label>
          <input matInput [(ngModel)]="searchText" (input)="applyFilter()">
          <mat-icon matSuffix>search</mat-icon>
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:160px">
          <mat-label>Tipo Contrato</mat-label>
          <mat-select [(ngModel)]="filterTipo" (selectionChange)="applyFilter()">
            <mat-option value="">Todos</mat-option>
            @for (t of tiposContrato; track t) {
              <mat-option [value]="t">{{t}}</mat-option>
            }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:140px">
          <mat-label>Status</mat-label>
          <mat-select [(ngModel)]="filterStatus" (selectionChange)="applyFilter()">
            <mat-option value="">Todos</mat-option>
            <mat-option value="Vigente">Vigente</mat-option>
            <mat-option value="Licença">Licença</mat-option>
            <mat-option value="Encerrado">Encerrado</mat-option>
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
        <ng-container matColumnDef="tipoContrato">
          <th mat-header-cell *matHeaderCellDef>Tipo</th>
          <td mat-cell *matCellDef="let row">{{row.tipoContrato}}</td>
        </ng-container>
        <ng-container matColumnDef="dataInicio">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Início</th>
          <td mat-cell *matCellDef="let row">{{row.dataInicio | date:'dd/MM/yyyy'}}</td>
        </ng-container>
        <ng-container matColumnDef="dataFim">
          <th mat-header-cell *matHeaderCellDef>Término</th>
          <td mat-cell *matCellDef="let row">{{row.dataFim ? (row.dataFim | date:'dd/MM/yyyy') : 'Indeterminado'}}</td>
        </ng-container>
        <ng-container matColumnDef="diasParaVencer">
          <th mat-header-cell *matHeaderCellDef>Dias p/ Vencer</th>
          <td mat-cell *matCellDef="let row">
            <span [class]="isVencendo(row) ? 'text-danger' : ''">
              {{row.diasParaVencer === 'Indeterminado' ? 'Indeterminado' : row.diasParaVencer}}
              @if (isVencendo(row)) { <mat-icon style="font-size:16px;vertical-align:middle">warning</mat-icon> }
            </span>
          </td>
        </ng-container>
        <ng-container matColumnDef="salarioBase">
          <th mat-header-cell *matHeaderCellDef>Salário</th>
          <td mat-cell *matCellDef="let row">{{row.salarioBase | currency:'BRL':'symbol':'1.2-2'}}</td>
        </ng-container>
        <ng-container matColumnDef="cargaHoraria">
          <th mat-header-cell *matHeaderCellDef>CH</th>
          <td mat-cell *matCellDef="let row">{{row.cargaHoraria}}</td>
        </ng-container>
        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef>Status</th>
          <td mat-cell *matCellDef="let row">
            <span [class]="'status-chip status-' + row.status.toLowerCase().replace('ê','e')">{{row.status}}</span>
          </td>
        </ng-container>
        <ng-container matColumnDef="renovacoes">
          <th mat-header-cell *matHeaderCellDef>Renov.</th>
          <td mat-cell *matCellDef="let row">{{row.renovacoes}}</td>
        </ng-container>
        <ng-container matColumnDef="acoes">
          <th mat-header-cell *matHeaderCellDef>Ações</th>
          <td mat-cell *matCellDef="let row">
            @if (auth.canWrite()) {<button mat-icon-button (click)="editContrato(row)" matTooltip="Editar"><mat-icon>edit</mat-icon></button>}
            @if (auth.canDelete()) {<button mat-icon-button color="warn" (click)="deleteContrato(row)" matTooltip="Excluir"><mat-icon>delete</mat-icon></button>}
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;" [class.warning-row]="isVencendo(row)"></tr>
      </table>
      <mat-paginator [pageSizeOptions]="[5,10,25]" showFirstLastButtons></mat-paginator>
    </div>

    @if (showForm) {
      <div class="modal-overlay" (click)="closeForm()">
        <div class="modal-box" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>{{editingId ? 'Editar' : 'Novo'}} Contrato</h2>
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
                  <mat-label>Tipo Contrato</mat-label>
                  <mat-select formControlName="tipoContrato">
                    @for (t of tiposContrato; track t) { <mat-option [value]="t">{{t}}</mat-option> }
                  </mat-select>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Status</mat-label>
                  <mat-select formControlName="status">
                    <mat-option value="Vigente">Vigente</mat-option>
                    <mat-option value="Licença">Licença</mat-option>
                    <mat-option value="Encerrado">Encerrado</mat-option>
                  </mat-select>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Data Início</mat-label>
                  <input matInput type="date" formControlName="dataInicio">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Data Fim (vazio = indeterminado)</mat-label>
                  <input matInput type="date" formControlName="dataFim">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Salário Base</mat-label>
                  <input matInput type="number" formControlName="salarioBase">
                  <span matPrefix>R$ </span>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Carga Horária</mat-label>
                  <input matInput formControlName="cargaHoraria" placeholder="ex: 44h">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Renovações</mat-label>
                  <input matInput type="number" formControlName="renovacoes">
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
    .modal-box { background:white;border-radius:8px;width:700px;max-width:95vw;max-height:90vh;display:flex;flex-direction:column; }
    .modal-header { display:flex;align-items:center;justify-content:space-between;padding:16px 20px;border-bottom:1px solid #e0e0e0; }
    .modal-header h2 { margin:0;font-size:18px;color:var(--color-primary); }
    .modal-body { flex:1;overflow-y:auto;padding:20px; }
    .modal-footer { padding:12px 20px;border-top:1px solid #e0e0e0;display:flex;justify-content:flex-end;gap:8px; }
  `]
})
export class ContratosComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns = ['matricula','nome','tipoContrato','dataInicio','dataFim','diasParaVencer','salarioBase','cargaHoraria','status','renovacoes','acoes'];
  dataSource = new MatTableDataSource<Contrato>();
  tiposContrato = ['CLT','Estatutário','Temporário','Comissionado','Estagiário'];
  searchText = ''; filterTipo = ''; filterStatus = '';
  showForm = false; editingId: number | null = null;
  form!: FormGroup;

  constructor(private api: ApiService, private fb: FormBuilder, private snack: MatSnackBar, public auth: AuthService) {}

  ngOnInit() {
    this.loadData();
    this.buildForm();
    this.dataSource.filterPredicate = (data: Contrato, filter: string) => {
      const f = JSON.parse(filter);
      return (!f.text || data.nome.toLowerCase().includes(f.text) || data.matricula.toLowerCase().includes(f.text))
        && (!f.tipo || data.tipoContrato === f.tipo)
        && (!f.status || data.status === f.status);
    };
  }

  loadData() {
    this.api.getContratos().subscribe(data => {
      this.dataSource.data = data;
      setTimeout(() => { this.dataSource.paginator = this.paginator; this.dataSource.sort = this.sort; });
    });
  }

  applyFilter() {
    this.dataSource.filter = JSON.stringify({ text: this.searchText.toLowerCase(), tipo: this.filterTipo, status: this.filterStatus });
  }

  isVencendo(c: Contrato): boolean {
    return c.dataFim !== null && c.status === 'Vigente' && typeof c.diasParaVencer === 'number' && c.diasParaVencer <= 30;
  }

  buildForm(data?: Contrato) {
    this.form = this.fb.group({
      matricula: [data?.matricula || '', Validators.required],
      nome: [data?.nome || '', Validators.required],
      tipoContrato: [data?.tipoContrato || 'CLT'],
      dataInicio: [data?.dataInicio || ''],
      dataFim: [data?.dataFim || ''],
      salarioBase: [data?.salarioBase || 0],
      cargaHoraria: [data?.cargaHoraria || '44h'],
      status: [data?.status || 'Vigente'],
      renovacoes: [data?.renovacoes || 0],
      observacoes: [data?.observacoes || '']
    });
  }

  openForm() { this.editingId = null; this.buildForm(); this.showForm = true; }
  editContrato(c: Contrato) { this.editingId = c.id; this.buildForm(c); this.showForm = true; }
  closeForm() { this.showForm = false; }

  save() {
    if (!this.auth.canWrite()) return;
    const v = this.form.value;
    const diasParaVencer = v.dataFim ? Math.ceil((new Date(v.dataFim).getTime() - Date.now()) / 86400000) : 'Indeterminado';
    const payload = { ...v, diasParaVencer, dataFim: v.dataFim || null };
    if (this.editingId) {
      this.api.updateContrato(this.editingId, { ...payload, id: this.editingId }).subscribe(() => {
        this.snack.open('Contrato atualizado!', '', { duration: 2000 }); this.loadData(); this.closeForm();
      });
    } else {
      this.api.createContrato(payload).subscribe(() => {
        this.snack.open('Contrato criado!', '', { duration: 2000 }); this.loadData(); this.closeForm();
      });
    }
  }

  deleteContrato(c: Contrato) {
    if (!this.auth.canDelete()) return;
    if (confirm(`Excluir contrato de ${c.nome}?`)) {
      this.api.deleteContrato(c.id).subscribe(() => { this.snack.open('Excluído!', '', { duration: 2000 }); this.loadData(); });
    }
  }

  exportCsv() {
    const rows = this.dataSource.filteredData;
    const csv = 'Matrícula,Nome,Tipo,Início,Fim,Salário,CH,Status\n' +
      rows.map(r => `${r.matricula},${r.nome},${r.tipoContrato},${r.dataInicio},${r.dataFim||'Indeterminado'},${r.salarioBase},${r.cargaHoraria},${r.status}`).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'contratos.csv'; a.click();
  }
}
