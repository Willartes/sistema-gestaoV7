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
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { CestaBasica } from '../../core/models/index';

@Component({
  selector: 'app-cesta-basica',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatTableModule, MatPaginatorModule,
    MatSortModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule,
    MatIconModule, MatCheckboxModule, MatSnackBarModule, MatTooltipModule],
  template: `
    <div class="page-header">
      <h1 class="page-title"><span class="material-icons">shopping_basket</span> Controle de Cesta Básica</h1>
      @if (auth.canWrite()) {
      <button mat-raised-button style="background:var(--color-primary);color:white" (click)="openForm()">
        <mat-icon>add</mat-icon> Novo Registro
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
        <mat-form-field appearance="outline" style="width:200px">
          <mat-label>Buscar nome/matrícula</mat-label>
          <input matInput [(ngModel)]="searchText" (input)="applyFilter()">
          <mat-icon matSuffix>search</mat-icon>
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:140px">
          <mat-label>Mês</mat-label>
          <mat-select [(ngModel)]="filterMes" (selectionChange)="applyFilter()">
            <mat-option value="">Todos</mat-option>
            @for (m of meses; track m) { <mat-option [value]="m">{{m}}</mat-option> }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:120px">
          <mat-label>Ano</mat-label>
          <mat-select [(ngModel)]="filterAno" (selectionChange)="applyFilter()">
            <mat-option value="">Todos</mat-option>
            <mat-option [value]="2025">2025</mat-option>
            <mat-option [value]="2024">2024</mat-option>
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:140px">
          <mat-label>Recebeu</mat-label>
          <mat-select [(ngModel)]="filterRecebeu" (selectionChange)="applyFilter()">
            <mat-option value="">Todos</mat-option>
            <mat-option value="sim">Sim</mat-option>
            <mat-option value="nao">Não</mat-option>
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
        <ng-container matColumnDef="mes">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Mês</th>
          <td mat-cell *matCellDef="let row">{{row.mes}}</td>
        </ng-container>
        <ng-container matColumnDef="ano">
          <th mat-header-cell *matHeaderCellDef>Ano</th>
          <td mat-cell *matCellDef="let row">{{row.ano}}</td>
        </ng-container>
        <ng-container matColumnDef="recebeu">
          <th mat-header-cell *matHeaderCellDef>Recebeu</th>
          <td mat-cell *matCellDef="let row">
            <span [class]="'status-chip ' + (row.recebeu ? 'status-ativo' : 'status-afastado')">
              {{row.recebeu ? '✅ Sim' : '❌ Não'}}
            </span>
          </td>
        </ng-container>
        <ng-container matColumnDef="dataEntrega">
          <th mat-header-cell *matHeaderCellDef>Data Entrega</th>
          <td mat-cell *matCellDef="let row">{{row.dataEntrega ? (row.dataEntrega | date:'dd/MM/yyyy') : '-'}}</td>
        </ng-container>
        <ng-container matColumnDef="assinatura">
          <th mat-header-cell *matHeaderCellDef>Assinatura</th>
          <td mat-cell *matCellDef="let row">
            <span [style.color]="row.assinatura ? 'var(--color-success)' : 'var(--color-text-muted)'">
              {{row.assinatura || 'Pendente'}}
            </span>
          </td>
        </ng-container>
        <ng-container matColumnDef="observacoes">
          <th mat-header-cell *matHeaderCellDef>Observações</th>
          <td mat-cell *matCellDef="let row" class="text-muted">{{row.observacoes || '-'}}</td>
        </ng-container>
        <ng-container matColumnDef="acoes">
          <th mat-header-cell *matHeaderCellDef>Ações</th>
          <td mat-cell *matCellDef="let row">
            @if (auth.canWrite()) {
            <button mat-icon-button (click)="toggleRecebeu(row)"
              [matTooltip]="row.recebeu ? 'Marcar como não recebido' : 'Confirmar recebimento'"
              [style.color]="row.recebeu ? 'var(--color-danger)' : 'var(--color-success)'">
              <mat-icon>{{row.recebeu ? 'remove_circle' : 'check_circle'}}</mat-icon>
            </button>
            }
            @if (auth.canWrite()) {<button mat-icon-button (click)="editCesta(row)" matTooltip="Editar"><mat-icon>edit</mat-icon></button>}
            @if (auth.canDelete()) {<button mat-icon-button color="warn" (click)="deleteCesta(row)" matTooltip="Excluir"><mat-icon>delete</mat-icon></button>}
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"
            [class.warning-row]="!row.recebeu"></tr>
      </table>
      <mat-paginator [pageSizeOptions]="[5,10,25]" showFirstLastButtons></mat-paginator>
    </div>

    @if (showForm) {
      <div class="modal-overlay" (click)="closeForm()">
        <div class="modal-box" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>{{editingId ? 'Editar' : 'Novo'}} Registro de Cesta Básica</h2>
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
                  <mat-label>Mês *</mat-label>
                  <mat-select formControlName="mes">
                    @for (m of meses; track m) { <mat-option [value]="m">{{m}}</mat-option> }
                  </mat-select>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Ano *</mat-label>
                  <input matInput type="number" formControlName="ano">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Data Entrega</mat-label>
                  <input matInput type="date" formControlName="dataEntrega">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Assinatura</mat-label>
                  <input matInput formControlName="assinatura">
                </mat-form-field>
                <div style="display:flex;align-items:center;gap:8px;padding:8px">
                  <mat-checkbox formControlName="recebeu">Recebeu a Cesta Básica</mat-checkbox>
                </div>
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
export class CestaBasicaComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns = ['matricula','nome','setor','mes','ano','recebeu','dataEntrega','assinatura','observacoes','acoes'];
  dataSource = new MatTableDataSource<CestaBasica>();
  setores = ['Operações','Saúde','Administrativo','Manutenção','Logística'];
  meses = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
  searchText = ''; filterMes = ''; filterAno: number | '' = ''; filterRecebeu = '';
  showForm = false; editingId: number | null = null;
  form!: FormGroup;
  stats: { label: string; value: number; color: string }[] = [];

  constructor(private api: ApiService, private fb: FormBuilder, private snack: MatSnackBar, public auth: AuthService) {}

  ngOnInit() {
    this.loadData();
    this.buildForm();
    this.dataSource.filterPredicate = (data: CestaBasica, filter: string) => {
      const f = JSON.parse(filter);
      return (!f.text || data.nome.toLowerCase().includes(f.text) || data.matricula.toLowerCase().includes(f.text))
        && (!f.mes || data.mes === f.mes)
        && (!f.ano || data.ano === f.ano)
        && (f.recebeu === '' || (f.recebeu === 'sim' ? data.recebeu : !data.recebeu));
    };
  }

  loadData() {
    this.api.getCestasBasicas().subscribe(data => {
      this.dataSource.data = data;
      this.stats = [
        { label: 'Total Registros', value: data.length, color: 'var(--color-primary)' },
        { label: 'Receberam', value: data.filter(c => c.recebeu).length, color: 'var(--color-success)' },
        { label: 'Não Receberam', value: data.filter(c => !c.recebeu).length, color: 'var(--color-danger)' },
        { label: 'Assinaturas OK', value: data.filter(c => c.assinatura === 'OK').length, color: 'var(--color-accent)' }
      ];
      setTimeout(() => { this.dataSource.paginator = this.paginator; this.dataSource.sort = this.sort; });
    });
  }

  applyFilter() {
    this.dataSource.filter = JSON.stringify({ text: this.searchText.toLowerCase(), mes: this.filterMes, ano: this.filterAno || '', recebeu: this.filterRecebeu });
  }

  buildForm(data?: CestaBasica) {
    this.form = this.fb.group({
      matricula: [data?.matricula || '', Validators.required],
      nome: [data?.nome || '', Validators.required],
      setor: [data?.setor || ''],
      mes: [data?.mes || 'Janeiro', Validators.required],
      ano: [data?.ano || 2025, Validators.required],
      recebeu: [data?.recebeu ?? false],
      dataEntrega: [data?.dataEntrega || null],
      assinatura: [data?.assinatura || ''],
      observacoes: [data?.observacoes || '']
    });
  }

  toggleRecebeu(c: CestaBasica) {
    if (!this.auth.canWrite()) return;
    const updated = { ...c, recebeu: !c.recebeu, assinatura: !c.recebeu ? 'OK' : null, dataEntrega: !c.recebeu ? new Date().toISOString().split('T')[0] : null };
    this.api.updateCestaBasica(c.id, updated).subscribe(() => {
      this.snack.open(updated.recebeu ? 'Recebimento confirmado!' : 'Recebimento removido!', '', { duration: 2000 });
      this.loadData();
    });
  }

  openForm() { this.editingId = null; this.buildForm(); this.showForm = true; }
  editCesta(c: CestaBasica) { this.editingId = c.id; this.buildForm(c); this.showForm = true; }
  closeForm() { this.showForm = false; }

  save() {
    if (!this.auth.canWrite()) return;
    const v = this.form.value;
    if (this.editingId) {
      this.api.updateCestaBasica(this.editingId, { ...v, id: this.editingId }).subscribe(() => {
        this.snack.open('Atualizado!', '', { duration: 2000 }); this.loadData(); this.closeForm();
      });
    } else {
      this.api.createCestaBasica(v).subscribe(() => {
        this.snack.open('Criado!', '', { duration: 2000 }); this.loadData(); this.closeForm();
      });
    }
  }

  deleteCesta(c: CestaBasica) {
    if (!this.auth.canDelete()) return;
    if (confirm(`Excluir registro de ${c.nome}?`)) {
      this.api.deleteCestaBasica(c.id).subscribe(() => { this.snack.open('Excluído!', '', { duration: 2000 }); this.loadData(); });
    }
  }

  exportCsv() {
    const rows = this.dataSource.filteredData;
    const csv = 'Matrícula,Nome,Setor,Mês,Ano,Recebeu,Data Entrega,Assinatura\n' +
      rows.map(r => `${r.matricula},${r.nome},${r.setor},${r.mes},${r.ano},${r.recebeu ? 'Sim' : 'Não'},${r.dataEntrega||''},${r.assinatura||''}`).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'cesta-basica.csv'; a.click();
  }
}
