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
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatChipsModule } from '@angular/material/chips';
import { MatTabsModule } from '@angular/material/tabs';
import { AuthService, Usuario } from '../../core/services/auth.service';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatTableModule, MatPaginatorModule,
    MatSortModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule,
    MatIconModule, MatSnackBarModule, MatTooltipModule, MatSlideToggleModule, MatChipsModule, MatTabsModule],
  template: `
    <div class="page-header">
      <h1 class="page-title">
        <span class="material-icons">manage_accounts</span>
        Gestão de Usuários
      </h1>
      <button mat-raised-button style="background:var(--color-primary);color:white" (click)="openForm()">
        <mat-icon>person_add</mat-icon> Novo Usuário
      </button>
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

    <!-- PERFIS LEGEND -->
    <div class="section-card mb-24">
      <div class="section-title"><span class="material-icons">shield</span> Perfis de Acesso</div>
      <div style="display:flex;flex-wrap:wrap;gap:12px">
        @for (p of perfisInfo; track p.perfil) {
          <div style="display:flex;align-items:flex-start;gap:10px;padding:12px 16px;background:#FAFAFA;border-radius:8px;border:1px solid #E8EDE8;flex:1;min-width:200px">
            <span class="material-icons" [style.color]="p.color">{{p.icon}}</span>
            <div>
              <div style="font-weight:600;font-size:13px" [style.color]="p.color">{{p.perfil}}</div>
              <div style="font-size:12px;color:var(--color-text-muted);margin-top:2px">{{p.desc}}</div>
            </div>
          </div>
        }
      </div>
    </div>

    <div class="table-container">
      <div class="table-toolbar">
        <mat-form-field appearance="outline" style="width:220px">
          <mat-label>Buscar por nome/login</mat-label>
          <input matInput [(ngModel)]="searchText" (input)="applyFilter()">
          <mat-icon matSuffix>search</mat-icon>
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:160px">
          <mat-label>Perfil</mat-label>
          <mat-select [(ngModel)]="filterPerfil" (selectionChange)="applyFilter()">
            <mat-option value="">Todos</mat-option>
            @for (p of perfis; track p) { <mat-option [value]="p">{{p}}</mat-option> }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:130px">
          <mat-label>Status</mat-label>
          <mat-select [(ngModel)]="filterAtivo" (selectionChange)="applyFilter()">
            <mat-option value="">Todos</mat-option>
            <mat-option value="ativo">Ativo</mat-option>
            <mat-option value="inativo">Inativo</mat-option>
          </mat-select>
        </mat-form-field>
      </div>

      <table mat-table [dataSource]="dataSource" matSort style="width:100%">
        <ng-container matColumnDef="avatar">
          <th mat-header-cell *matHeaderCellDef></th>
          <td mat-cell *matCellDef="let row">
            <div class="user-avatar" [style.background]="getAvatarColor(row.perfil)">
              {{row.nome.charAt(0).toUpperCase()}}
            </div>
          </td>
        </ng-container>
        <ng-container matColumnDef="nome">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Nome</th>
          <td mat-cell *matCellDef="let row">
            <strong>{{row.nome}}</strong>
            <div style="font-size:12px;color:var(--color-text-muted)">{{row.email}}</div>
          </td>
        </ng-container>
        <ng-container matColumnDef="login">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Login</th>
          <td mat-cell *matCellDef="let row"><code style="background:#F0F4F0;padding:2px 8px;border-radius:4px;font-size:13px">{{row.login}}</code></td>
        </ng-container>
        <ng-container matColumnDef="perfil">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Perfil</th>
          <td mat-cell *matCellDef="let row">
            <span [class]="'status-chip perfil-' + row.perfil.toLowerCase()">
              {{row.perfil}}
            </span>
          </td>
        </ng-container>
        <ng-container matColumnDef="setor">
          <th mat-header-cell *matHeaderCellDef>Setor</th>
          <td mat-cell *matCellDef="let row">{{row.setor || '—'}}</td>
        </ng-container>
        <ng-container matColumnDef="ultimoAcesso">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Último Acesso</th>
          <td mat-cell *matCellDef="let row" class="text-muted" style="font-size:12px">
            {{row.ultimoAcesso ? (row.ultimoAcesso | date:'dd/MM/yyyy HH:mm') : 'Nunca'}}
          </td>
        </ng-container>
        <ng-container matColumnDef="criadoEm">
          <th mat-header-cell *matHeaderCellDef>Criado em</th>
          <td mat-cell *matCellDef="let row" class="text-muted" style="font-size:12px">
            {{row.criadoEm | date:'dd/MM/yyyy'}}
          </td>
        </ng-container>
        <ng-container matColumnDef="ativo">
          <th mat-header-cell *matHeaderCellDef>Ativo</th>
          <td mat-cell *matCellDef="let row">
            <mat-slide-toggle
              [checked]="row.ativo"
              (change)="toggleAtivo(row)"
              [color]="'primary'"
              [disabled]="row.login === 'admin'">
            </mat-slide-toggle>
          </td>
        </ng-container>
        <ng-container matColumnDef="acoes">
          <th mat-header-cell *matHeaderCellDef>Ações</th>
          <td mat-cell *matCellDef="let row">
            <button mat-icon-button (click)="editUsuario(row)" matTooltip="Editar usuário">
              <mat-icon>edit</mat-icon>
            </button>
            <button mat-icon-button (click)="resetSenha(row)" matTooltip="Redefinir senha" style="color:var(--color-warning)">
              <mat-icon>lock_reset</mat-icon>
            </button>
            <button mat-icon-button color="warn" (click)="deleteUsuario(row)"
              [disabled]="row.login === 'admin'" matTooltip="Excluir usuário">
              <mat-icon>delete</mat-icon>
            </button>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"
            [style.opacity]="row.ativo ? 1 : 0.5"></tr>
      </table>
      <mat-paginator [pageSizeOptions]="[5,10,25]" showFirstLastButtons></mat-paginator>
    </div>

    <!-- FORM MODAL -->
    @if (showForm) {
      <div class="modal-overlay" (click)="closeForm()">
        <div class="modal-box" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>{{editingId ? 'Editar' : 'Novo'}} Usuário</h2>
            <button mat-icon-button (click)="closeForm()"><mat-icon>close</mat-icon></button>
          </div>
          <div class="modal-body">
            <form [formGroup]="form">
              <div class="grid-2">
                <mat-form-field appearance="outline">
                  <mat-label>Nome Completo *</mat-label>
                  <input matInput formControlName="nome">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>E-mail *</mat-label>
                  <input matInput type="email" formControlName="email">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Login *</mat-label>
                  <input matInput formControlName="login" placeholder="ex: joao.silva">
                  <mat-hint>Usado para entrar no sistema</mat-hint>
                </mat-form-field>
                @if (!editingId) {
                  <mat-form-field appearance="outline">
                    <mat-label>Senha *</mat-label>
                    <input matInput [type]="showNovaSenha ? 'text' : 'password'" formControlName="senha">
                    <button matSuffix mat-icon-button type="button" (click)="showNovaSenha = !showNovaSenha">
                      <mat-icon>{{showNovaSenha ? 'visibility_off' : 'visibility'}}</mat-icon>
                    </button>
                    <mat-hint>Mínimo 6 caracteres</mat-hint>
                  </mat-form-field>
                }
                <mat-form-field appearance="outline">
                  <mat-label>Perfil *</mat-label>
                  <mat-select formControlName="perfil">
                    @for (p of perfis; track p) { <mat-option [value]="p">{{p}}</mat-option> }
                  </mat-select>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Setor</mat-label>
                  <mat-select formControlName="setor">
                    <mat-option value="">Todos os setores</mat-option>
                    @for (s of setores; track s) { <mat-option [value]="s">{{s}}</mat-option> }
                  </mat-select>
                </mat-form-field>
              </div>

              <!-- Permissões por perfil -->
              <div style="background:#F5F7F5;border-radius:8px;padding:16px;margin-top:8px">
                <div style="font-size:12px;font-weight:600;color:var(--color-primary);margin-bottom:12px;text-transform:uppercase;letter-spacing:0.5px">
                  Permissões do Perfil Selecionado
                </div>
                @if (form.get('perfil')?.value) {
                  <div style="font-size:13px;color:var(--color-text-muted);line-height:1.8">
                    {{getPerfilDesc(form.get('perfil')?.value)}}
                  </div>
                }
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button mat-button (click)="closeForm()">Cancelar</button>
            <button mat-raised-button style="background:var(--color-primary);color:white"
              (click)="save()" [disabled]="form.invalid">
              <mat-icon>save</mat-icon> Salvar
            </button>
          </div>
        </div>
      </div>
    }

    <!-- RESET SENHA MODAL -->
    @if (showResetSenha) {
      <div class="modal-overlay" (click)="showResetSenha = false">
        <div class="modal-box" style="max-width:400px" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>Redefinir Senha</h2>
            <button mat-icon-button (click)="showResetSenha = false"><mat-icon>close</mat-icon></button>
          </div>
          <div class="modal-body">
            <p style="margin-bottom:16px;color:var(--color-text-muted)">
              Definir nova senha para: <strong>{{usuarioResetando?.nome}}</strong>
            </p>
            <mat-form-field appearance="outline" style="width:100%">
              <mat-label>Nova Senha *</mat-label>
              <input matInput [type]="showNovaSenha ? 'text' : 'password'" [(ngModel)]="novaSenha" placeholder="Mínimo 6 caracteres">
              <button matSuffix mat-icon-button type="button" (click)="showNovaSenha = !showNovaSenha">
                <mat-icon>{{showNovaSenha ? 'visibility_off' : 'visibility'}}</mat-icon>
              </button>
            </mat-form-field>
          </div>
          <div class="modal-footer">
            <button mat-button (click)="showResetSenha = false">Cancelar</button>
            <button mat-raised-button style="background:var(--color-warning);color:white"
              (click)="confirmarReset()" [disabled]="novaSenha.length < 6">
              <mat-icon>lock_reset</mat-icon> Redefinir
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .user-avatar {
      width: 36px; height: 36px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      color: white; font-weight: 700; font-size: 15px;
    }
    .perfil-administrador { background: #FDEDEC; color: #C0392B; }
    .perfil-gestor { background: #FFF3E0; color: #B8860B; }
    .perfil-operador { background: #E8F5E9; color: #2D5A1B; }
    .perfil-visualizador { background: #E3F2FD; color: #1565C0; }
    .modal-overlay { position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:1000;display:flex;align-items:center;justify-content:center; }
    .modal-box { background:white;border-radius:8px;width:680px;max-width:95vw;max-height:90vh;display:flex;flex-direction:column; }
    .modal-header { display:flex;align-items:center;justify-content:space-between;padding:16px 20px;border-bottom:1px solid #e0e0e0; }
    .modal-header h2 { margin:0;font-size:18px;color:var(--color-primary); }
    .modal-body { flex:1;overflow-y:auto;padding:20px; }
    .modal-footer { padding:12px 20px;border-top:1px solid #e0e0e0;display:flex;justify-content:flex-end;gap:8px; }
  `]
})
export class UsuariosComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns = ['avatar','nome','login','perfil','setor','ultimoAcesso','criadoEm','ativo','acoes'];
  dataSource = new MatTableDataSource<Usuario>();
  searchText = ''; filterPerfil = ''; filterAtivo = '';
  showForm = false; editingId: number | null = null;
  showResetSenha = false; usuarioResetando: Usuario | null = null;
  novaSenha = ''; showNovaSenha = false;
  form!: FormGroup;
  stats: { label: string; value: number; color: string }[] = [];
  perfis = ['Administrador','Gestor','Operador','Visualizador'];
  setores = ['Operações','Saúde','Administrativo','Manutenção','Logística'];

  perfisInfo = [
    { perfil: 'Administrador', icon: 'admin_panel_settings', color: '#C0392B',
      desc: 'Acesso total: configura o sistema, gerencia usuários, todos os módulos' },
    { perfil: 'Gestor', icon: 'supervisor_account', color: '#B8860B',
      desc: 'Acessa todos os módulos de RH, aprova ausências, visualiza relatórios' },
    { perfil: 'Operador', icon: 'person', color: '#2D5A1B',
      desc: 'Registra frequência, ausências, férias e cesta básica do próprio setor' },
    { perfil: 'Visualizador', icon: 'visibility', color: '#1565C0',
      desc: 'Somente visualização — sem editar ou excluir dados' }
  ];

  constructor(private auth: AuthService, private fb: FormBuilder, private snack: MatSnackBar) {}

  ngOnInit() {
    this.loadData();
    this.buildForm();
    this.dataSource.filterPredicate = (data: Usuario, filter: string) => {
      const f = JSON.parse(filter);
      return (!f.text || data.nome.toLowerCase().includes(f.text) || data.login.toLowerCase().includes(f.text))
        && (!f.perfil || data.perfil === f.perfil)
        && (f.ativo === '' || (f.ativo === 'ativo' ? data.ativo : !data.ativo));
    };
  }

  loadData() {
    this.auth.getUsuarios().subscribe(data => {
      this.dataSource.data = data;
      this.stats = [
        { label: 'Total Usuários', value: data.length, color: 'var(--color-primary)' },
        { label: 'Ativos', value: data.filter(u => u.ativo).length, color: 'var(--color-success)' },
        { label: 'Administradores', value: data.filter(u => u.perfil === 'Administrador').length, color: 'var(--color-danger)' },
        { label: 'Inativos', value: data.filter(u => !u.ativo).length, color: 'var(--color-text-muted)' }
      ];
      setTimeout(() => { this.dataSource.paginator = this.paginator; this.dataSource.sort = this.sort; });
    });
  }

  applyFilter() {
    this.dataSource.filter = JSON.stringify({ text: this.searchText.toLowerCase(), perfil: this.filterPerfil, ativo: this.filterAtivo });
  }

  buildForm(data?: Usuario) {
    this.form = this.fb.group({
      nome: [data?.nome || '', Validators.required],
      email: [data?.email || '', [Validators.required, Validators.email]],
      login: [data?.login || '', Validators.required],
      senha: ['', this.editingId ? [] : [Validators.required, Validators.minLength(6)]],
      perfil: [data?.perfil || 'Operador', Validators.required],
      setor: [data?.setor || ''],
      ativo: [data?.ativo ?? true]
    });
  }

  getAvatarColor(perfil: string): string {
    const map: { [k: string]: string } = {
      'Administrador': '#C0392B', 'Gestor': '#B8860B',
      'Operador': '#2D5A1B', 'Visualizador': '#1565C0'
    };
    return map[perfil] || '#5A7A5A';
  }

  getPerfilDesc(perfil: string): string {
    const info = this.perfisInfo.find(p => p.perfil === perfil);
    return info?.desc || '';
  }

  openForm() { this.editingId = null; this.buildForm(); this.showForm = true; }
  editUsuario(u: Usuario) {
    this.editingId = u.id;
    this.buildForm(u);
    // Remove validação de senha obrigatória ao editar
    this.form.get('senha')?.clearValidators();
    this.form.get('senha')?.updateValueAndValidity();
    this.showForm = true;
  }
  closeForm() { this.showForm = false; }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.value;

    if (this.editingId) {
      const payload: Partial<Usuario> = {
        nome: v.nome, email: v.email, login: v.login,
        perfil: v.perfil, setor: v.setor, ativo: v.ativo
      };
      if (v.senha) payload.senha = v.senha;
      this.auth.updateUsuario(this.editingId, payload).subscribe(() => {
        this.snack.open('Usuário atualizado!', '', { duration: 2000 });
        this.loadData(); this.closeForm();
      });
    } else {
      const payload: Omit<Usuario, 'id'> = {
        ...v, ativo: true, criadoEm: new Date().toISOString().split('T')[0]
      };
      this.auth.createUsuario(payload).subscribe(() => {
        this.snack.open('Usuário criado com sucesso!', '', { duration: 2000 });
        this.loadData(); this.closeForm();
      });
    }
  }

  toggleAtivo(u: Usuario) {
    this.auth.toggleAtivo(u).subscribe(() => {
      this.snack.open(`Usuário ${u.ativo ? 'desativado' : 'ativado'}!`, '', { duration: 2000 });
      this.loadData();
    });
  }

  resetSenha(u: Usuario) {
    this.usuarioResetando = u;
    this.novaSenha = '';
    this.showResetSenha = true;
  }

  confirmarReset() {
    if (!this.usuarioResetando || this.novaSenha.length < 6) return;
    this.auth.updateUsuario(this.usuarioResetando.id, { senha: this.novaSenha }).subscribe(() => {
      this.snack.open('Senha redefinida com sucesso!', '', { duration: 2000 });
      this.showResetSenha = false;
    });
  }

  deleteUsuario(u: Usuario) {
    if (u.login === 'admin') { this.snack.open('O usuário admin não pode ser excluído.', '', { duration: 3000 }); return; }
    if (confirm(`Excluir o usuário "${u.nome}"? Esta ação não pode ser desfeita.`)) {
      this.auth.deleteUsuario(u.id).subscribe(() => {
        this.snack.open('Usuário excluído!', '', { duration: 2000 });
        this.loadData();
      });
    }
  }
}
