import { Component, computed } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule,
    MatIconModule, MatButtonModule, MatTooltipModule, MatMenuModule, MatDividerModule],
  template: `
    @if (isLoggedIn()) {
      <div class="app-layout">
        <header class="app-header">
          <span class="material-icons" style="font-size:28px;margin-right:8px">local_hospital</span>
          <span style="font-size:17px;font-weight:700;letter-spacing:0.5px">Sistema RH – Central de Ambulância</span>
          <span class="spacer"></span>
          <div class="header-user" [matMenuTriggerFor]="userMenu" style="cursor:pointer">
            <div class="header-avatar">{{userInitial()}}</div>
            <div class="header-user-info">
              <span class="header-user-name">{{userName()}}</span>
              <span class="header-user-role" [class]="userPerfilClass()">{{userPerfil()}}</span>
            </div>
            <span class="material-icons" style="font-size:18px;color:rgba(255,255,255,0.7)">expand_more</span>
          </div>
          <mat-menu #userMenu="matMenu" xPosition="before">
            <div style="padding:12px 16px;border-bottom:1px solid #E0E0E0;min-width:200px">
              <div style="font-weight:600;font-size:14px">{{userName()}}</div>
              <div style="font-size:12px;color:#777;margin-top:2px">{{userPerfil()}}</div>
            </div>
            @if (isAdmin()) {
              <button mat-menu-item routerLink="/usuarios"><mat-icon>manage_accounts</mat-icon> Gestão de Usuários</button>
              <mat-divider></mat-divider>
            }
            <button mat-menu-item routerLink="/configuracoes"><mat-icon>settings</mat-icon> Configurações</button>
            <mat-divider></mat-divider>
            <button mat-menu-item (click)="logout()" style="color:#C0392B">
              <mat-icon style="color:#C0392B">logout</mat-icon> Sair do Sistema
            </button>
          </mat-menu>
        </header>

        <nav class="app-sidebar">
          <div class="sidebar-nav">
            <div class="sidebar-section-title">Painéis</div>
            <a class="sidebar-item" routerLink="/dashboard" routerLinkActive="active">
              <span class="material-icons">dashboard</span> Dashboard
            </a>
            <a class="sidebar-item" routerLink="/frequencia-consolidada" routerLinkActive="active">
              <span class="material-icons">bar_chart</span> Freq. Consolidada
            </a>
            <div class="sidebar-section-title">Cadastros</div>
            <a class="sidebar-item" routerLink="/colaboradores" routerLinkActive="active">
              <span class="material-icons">people</span> Colaboradores
            </a>
            <a class="sidebar-item" routerLink="/contratos" routerLinkActive="active">
              <span class="material-icons">description</span> Contratos
            </a>
            <div class="sidebar-section-title">Frequência Mensal</div>
            <div class="sidebar-item" (click)="toggleFreq()" style="cursor:pointer;justify-content:space-between">
              <span style="display:flex;align-items:center;gap:12px">
                <span class="material-icons">calendar_month</span> Frequência
              </span>
              <span class="material-icons" style="font-size:18px">{{freqExpanded ? 'expand_less' : 'expand_more'}}</span>
            </div>
            @if (freqExpanded) {
              <div class="sidebar-submenu">
                @for (m of meses; track m.route) {
                  <a class="sidebar-item" [routerLink]="['/frequencia', m.route]" routerLinkActive="active">
                    <span class="material-icons" style="font-size:16px">chevron_right</span> {{m.label}}
                  </a>
                }
              </div>
            }
            <div class="sidebar-section-title">Controles</div>
            <a class="sidebar-item" routerLink="/ausencias" routerLinkActive="active">
              <span class="material-icons">event_busy</span> Ausências
            </a>
            <a class="sidebar-item" routerLink="/ferias" routerLinkActive="active">
              <span class="material-icons">beach_access</span> Férias
            </a>
            <a class="sidebar-item" routerLink="/licenca-premio" routerLinkActive="active">
              <span class="material-icons">emoji_events</span> Licença Prêmio
            </a>
            <a class="sidebar-item" routerLink="/cesta-basica" routerLinkActive="active">
              <span class="material-icons">shopping_basket</span> Cesta Básica
            </a>
            <div class="sidebar-section-title">Sistema</div>
            @if (isAdmin()) {
              <a class="sidebar-item" routerLink="/usuarios" routerLinkActive="active"
                style="border-left:3px solid rgba(255,200,0,0.5)">
                <span class="material-icons">manage_accounts</span> Usuários
                <span style="margin-left:auto;background:rgba(255,200,0,0.2);padding:1px 6px;border-radius:8px;font-size:10px">ADMIN</span>
              </a>
            }
            @if (isAdmin()) {
            <a class="sidebar-item" routerLink="/configuracoes" routerLinkActive="active">
              <span class="material-icons">settings</span> Configurações
            </a>
            }
            <div style="margin-top:24px;padding:0 8px">
              <button class="sidebar-item" (click)="logout()"
                style="width:calc(100% - 0px);background:rgba(192,57,43,0.15);border-radius:8px;color:rgba(255,180,180,0.9)">
                <span class="material-icons">logout</span> Sair do Sistema
              </button>
            </div>
          </div>
        </nav>

        <main class="app-content">
          @if (!canWrite()) {
            <div class="readonly-banner">
              <span class="material-icons">visibility</span>
              <strong>Modo Somente Leitura</strong> — Seu perfil ({{ userPerfil() }}) não permite criar, editar ou excluir registros.
              <span style="margin-left:auto;font-size:12px;opacity:0.8">Contate o administrador para obter acesso de edição.</span>
            </div>
          }
          <router-outlet></router-outlet>
        </main>
      </div>
    } @else {
      <router-outlet></router-outlet>
    }
  `,
  styles: [`
    .header-user { display:flex;align-items:center;gap:10px;padding:6px 10px;border-radius:8px;transition:background 0.2s; }
    .header-user:hover { background:rgba(255,255,255,0.1); }
    .header-avatar { width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,0.2);border:2px solid rgba(255,255,255,0.4);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:15px;color:white;flex-shrink:0; }
    .header-user-info { display:flex;flex-direction:column;line-height:1.2; }
    .header-user-name { font-size:13px;font-weight:600;color:white; }
    .header-user-role { font-size:11px;color:rgba(255,255,255,0.65); }
    .readonly-banner {
      display:flex; align-items:center; gap:10px; flex-wrap:wrap;
      background:#FFF8E1; border:1px solid #FFD54F; border-radius:8px;
      padding:10px 16px; margin-bottom:20px;
      font-size:13px; color:#5D4037;
    }
    .readonly-banner .material-icons { font-size:18px; color:#F57F17; flex-shrink:0; }
  `]
})
export class AppComponent {
  freqExpanded = false;
  meses = [
    {label:'Janeiro',route:'janeiro'},{label:'Fevereiro',route:'fevereiro'},
    {label:'Março',route:'marco'},{label:'Abril',route:'abril'},
    {label:'Maio',route:'maio'},{label:'Junho',route:'junho'},
    {label:'Julho',route:'julho'},{label:'Agosto',route:'agosto'},
    {label:'Setembro',route:'setembro'},{label:'Outubro',route:'outubro'},
    {label:'Novembro',route:'novembro'},{label:'Dezembro',route:'dezembro'}
  ];
  isLoggedIn = computed(() => this.auth.isLoggedIn());
  isAdmin = computed(() => this.auth.isAdmin());
  canWrite = computed(() => this.auth.canWrite());
  userPerfilClass = computed(() => {
    const p = this.auth.perfil;
    if (p === 'Administrador') return 'perfil-admin';
    if (p === 'Gestor') return 'perfil-gestor';
    if (p === 'Operador') return 'perfil-operador';
    return 'perfil-viewer';
  });
  userName = computed(() => this.auth.currentUser()?.nome || '');
  userPerfil = computed(() => this.auth.currentUser()?.perfil || '');
  userInitial = computed(() => (this.auth.currentUser()?.nome || 'U').charAt(0).toUpperCase());

  constructor(private auth: AuthService) {}
  toggleFreq() { this.freqExpanded = !this.freqExpanded; }
  logout() { this.auth.logout(); }
}
