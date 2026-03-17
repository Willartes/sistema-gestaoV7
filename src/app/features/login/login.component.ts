import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule,
    MatFormFieldModule, MatInputModule, MatButtonModule,
    MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="login-wrapper">
      <!-- BACKGROUND ANIMATED -->
      <div class="bg-layer">
        <div class="pulse-ring r1"></div>
        <div class="pulse-ring r2"></div>
        <div class="pulse-ring r3"></div>
        <div class="cross-pattern"></div>
        <!-- ECG Line SVG -->
        <svg class="ecg-line" viewBox="0 0 1200 120" preserveAspectRatio="none">
          <polyline class="ecg-path"
            points="0,60 100,60 120,60 140,20 160,100 180,60 220,60 240,30 260,90 280,60 380,60 400,60 420,10 440,110 460,60 520,60 540,45 560,75 580,60 680,60 700,60 720,20 740,100 760,60 800,60 820,30 840,90 860,60 960,60 980,60 1000,10 1020,110 1040,60 1100,60 1120,45 1140,75 1160,60 1200,60"
            fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2"/>
        </svg>
      </div>

      <!-- LEFT PANEL -->
      <div class="left-panel">
        <div class="brand-area">
          <div class="logo-icon">
            <span class="material-icons">local_hospital</span>
          </div>
          <h1 class="brand-title">Central de<br>Ambulância</h1>
          <p class="brand-sub">Sistema Integrado de Gestão de RH</p>
        </div>

        <div class="features-list">
          <div class="feature-item">
            <span class="material-icons">people</span>
            <span>Gestão completa de colaboradores</span>
          </div>
          <div class="feature-item">
            <span class="material-icons">calendar_month</span>
            <span>Controle de frequência mensal</span>
          </div>
          <div class="feature-item">
            <span class="material-icons">beach_access</span>
            <span>Férias, licenças e ausências</span>
          </div>
          <div class="feature-item">
            <span class="material-icons">bar_chart</span>
            <span>Dashboard e relatórios em tempo real</span>
          </div>
        </div>

        <div class="version-badge">v1.0 · 2025</div>
      </div>

      <!-- RIGHT PANEL / FORM -->
      <div class="right-panel">
        <div class="login-card">
          <div class="card-header">
            <div class="card-icon">
              <span class="material-icons">lock</span>
            </div>
            <h2>Bem-vindo de volta</h2>
            <p>Faça login para acessar o sistema</p>
          </div>

          <form [formGroup]="form" (ngSubmit)="onLogin()" class="login-form">
            <div class="field-group">
              <label class="field-label">Login ou E-mail</label>
              <div class="field-wrapper" [class.focused]="loginFocused" [class.has-error]="form.get('login')?.invalid && form.get('login')?.touched">
                <span class="material-icons field-icon">person</span>
                <input
                  type="text"
                  class="field-input"
                  formControlName="login"
                  placeholder="seu.login ou email@..."
                  (focus)="loginFocused = true"
                  (blur)="loginFocused = false"
                  autocomplete="username">
              </div>
              @if (form.get('login')?.invalid && form.get('login')?.touched) {
                <span class="field-error">Informe seu login ou e-mail</span>
              }
            </div>

            <div class="field-group">
              <label class="field-label">Senha</label>
              <div class="field-wrapper" [class.focused]="senhaFocused" [class.has-error]="form.get('senha')?.invalid && form.get('senha')?.touched">
                <span class="material-icons field-icon">lock_outline</span>
                <input
                  [type]="showSenha ? 'text' : 'password'"
                  class="field-input"
                  formControlName="senha"
                  placeholder="••••••••"
                  (focus)="senhaFocused = true"
                  (blur)="senhaFocused = false"
                  autocomplete="current-password">
                <button type="button" class="toggle-senha" (click)="showSenha = !showSenha">
                  <span class="material-icons">{{showSenha ? 'visibility_off' : 'visibility'}}</span>
                </button>
              </div>
              @if (form.get('senha')?.invalid && form.get('senha')?.touched) {
                <span class="field-error">Informe sua senha</span>
              }
            </div>

            @if (errorMsg) {
              <div class="error-alert">
                <span class="material-icons">error_outline</span>
                <span>{{errorMsg}}</span>
              </div>
            }

            <button type="submit" class="login-btn" [class.loading]="loading" [disabled]="loading">
              @if (loading) {
                <span class="spinner"></span>
                <span>Autenticando...</span>
              } @else {
                <span class="material-icons">login</span>
                <span>Entrar no Sistema</span>
              }
            </button>
          </form>

          <div class="login-hint">
            <span class="material-icons" style="font-size:14px">info</span>
            Acesso restrito a colaboradores autorizados.<br>
            Contate o administrador para obter acesso.
          </div>

          <!-- DEFAULT CREDENTIALS HINT (remove in production) -->
          <div class="dev-hint">
            <div class="dev-hint-title">👤 Credenciais de demonstração</div>
            <div class="dev-hint-row">
              <span class="badge-admin">Admin</span>
              <code>admin</code> / <code>admin123</code>
            </div>
            <div class="dev-hint-row">
              <span class="badge-user">Operador</span>
              <code>joao.silva</code> / <code>123456</code>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700;800&display=swap');

    :host { display: block; height: 100vh; overflow: hidden; }

    .login-wrapper {
      display: flex;
      height: 100vh;
      font-family: 'Sora', 'Roboto', sans-serif;
      position: relative;
    }

    /* ===== BACKGROUND ===== */
    .bg-layer {
      position: fixed;
      inset: 0;
      background: linear-gradient(135deg, #0D2414 0%, #1A3A20 30%, #0F2E2C 65%, #0A1F1E 100%);
      z-index: 0;
      overflow: hidden;
    }

    .pulse-ring {
      position: absolute;
      border-radius: 50%;
      border: 1px solid rgba(184, 134, 11, 0.15);
      animation: pulse-expand 6s ease-out infinite;
    }
    .r1 { width: 300px; height: 300px; top: -100px; left: -100px; animation-delay: 0s; }
    .r2 { width: 500px; height: 500px; top: -200px; left: -200px; animation-delay: 2s; }
    .r3 { width: 700px; height: 700px; top: -300px; left: -300px; animation-delay: 4s; }

    @keyframes pulse-expand {
      0% { transform: scale(0.8); opacity: 0.4; }
      100% { transform: scale(1.4); opacity: 0; }
    }

    .cross-pattern {
      position: absolute;
      inset: 0;
      background-image:
        radial-gradient(circle, rgba(45,90,27,0.08) 1px, transparent 1px);
      background-size: 32px 32px;
    }

    .ecg-line {
      position: absolute;
      bottom: 80px;
      left: 0;
      width: 100%;
      height: 120px;
      opacity: 0.6;
    }

    .ecg-path {
      stroke-dasharray: 3000;
      stroke-dashoffset: 3000;
      animation: ecg-draw 4s ease-in-out infinite;
    }

    @keyframes ecg-draw {
      0% { stroke-dashoffset: 3000; }
      60% { stroke-dashoffset: 0; }
      80% { opacity: 1; }
      100% { stroke-dashoffset: 0; opacity: 0; }
    }

    /* ===== LEFT PANEL ===== */
    .left-panel {
      position: relative;
      z-index: 1;
      width: 440px;
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding: 60px 48px;
      color: white;
    }

    .brand-area {
      margin-bottom: 48px;
    }

    .logo-icon {
      width: 72px;
      height: 72px;
      border-radius: 20px;
      background: linear-gradient(135deg, #B8860B, #2D5A1B);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 24px;
      box-shadow: 0 8px 32px rgba(184,134,11,0.35);
    }

    .logo-icon .material-icons {
      font-size: 36px;
      color: white;
    }

    .brand-title {
      font-size: 38px;
      font-weight: 800;
      line-height: 1.1;
      margin: 0 0 10px;
      background: linear-gradient(135deg, #FFD700, #B8860B, #4A7C3F);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .brand-sub {
      font-size: 14px;
      color: rgba(255,255,255,0.55);
      letter-spacing: 0.5px;
      margin: 0;
    }

    .features-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .feature-item {
      display: flex;
      align-items: center;
      gap: 14px;
      font-size: 14px;
      color: rgba(255,255,255,0.7);
      padding: 12px 16px;
      background: rgba(255,255,255,0.04);
      border-radius: 10px;
      border: 1px solid rgba(255,255,255,0.07);
      transition: all 0.25s;
    }

    .feature-item:hover {
      background: rgba(255,255,255,0.08);
      color: rgba(255,255,255,0.9);
    }

    .feature-item .material-icons {
      font-size: 20px;
      color: #B8860B;
      flex-shrink: 0;
    }

    .version-badge {
      margin-top: 40px;
      font-size: 11px;
      color: rgba(255,255,255,0.25);
      letter-spacing: 1px;
    }

    /* ===== RIGHT PANEL ===== */
    .right-panel {
      position: relative;
      z-index: 1;
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 40px 24px;
    }

    .login-card {
      background: rgba(255,255,255,0.97);
      border-radius: 24px;
      width: 100%;
      max-width: 440px;
      padding: 44px 40px 36px;
      box-shadow:
        0 32px 80px rgba(0,0,0,0.4),
        0 0 0 1px rgba(255,255,255,0.1),
        inset 0 1px 0 rgba(255,255,255,0.8);
      animation: card-enter 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    @keyframes card-enter {
      from { transform: translateY(24px) scale(0.97); opacity: 0; }
      to { transform: translateY(0) scale(1); opacity: 1; }
    }

    .card-header {
      text-align: center;
      margin-bottom: 36px;
    }

    .card-icon {
      width: 56px;
      height: 56px;
      background: linear-gradient(135deg, #2D5A1B, #1B5C5A);
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 18px;
      box-shadow: 0 8px 24px rgba(45,90,27,0.3);
    }

    .card-icon .material-icons {
      font-size: 26px;
      color: white;
    }

    .card-header h2 {
      font-size: 22px;
      font-weight: 700;
      color: #1A2E1A;
      margin: 0 0 6px;
    }

    .card-header p {
      font-size: 14px;
      color: #7A8A7A;
      margin: 0;
    }

    /* ===== FORM ===== */
    .login-form {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .field-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .field-label {
      font-size: 12px;
      font-weight: 600;
      color: #3A5A3A;
      text-transform: uppercase;
      letter-spacing: 0.8px;
    }

    .field-wrapper {
      display: flex;
      align-items: center;
      background: #F5F7F5;
      border: 2px solid #D8E8D8;
      border-radius: 12px;
      padding: 0 14px;
      transition: all 0.2s;
      height: 52px;
    }

    .field-wrapper.focused {
      border-color: #2D5A1B;
      background: white;
      box-shadow: 0 0 0 4px rgba(45,90,27,0.08);
    }

    .field-wrapper.has-error {
      border-color: #C0392B;
      background: #FFF5F5;
    }

    .field-icon {
      font-size: 20px;
      color: #5A7A5A;
      margin-right: 10px;
      flex-shrink: 0;
    }

    .field-input {
      flex: 1;
      border: none;
      background: transparent;
      outline: none;
      font-size: 15px;
      font-family: 'Sora', sans-serif;
      color: #1A2E1A;
    }

    .field-input::placeholder {
      color: #AAB8AA;
    }

    .toggle-senha {
      background: none;
      border: none;
      cursor: pointer;
      padding: 4px;
      color: #7A8A7A;
      display: flex;
      align-items: center;
      transition: color 0.2s;
    }
    .toggle-senha:hover { color: #2D5A1B; }

    .field-error {
      font-size: 12px;
      color: #C0392B;
      margin-top: 2px;
    }

    .error-alert {
      display: flex;
      align-items: center;
      gap: 10px;
      background: #FDEDEC;
      border: 1px solid #F5B7B1;
      border-radius: 10px;
      padding: 12px 16px;
      font-size: 14px;
      color: #C0392B;
      animation: shake 0.4s ease;
    }

    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20%, 60% { transform: translateX(-6px); }
      40%, 80% { transform: translateX(6px); }
    }

    .error-alert .material-icons { font-size: 20px; flex-shrink: 0; }

    .login-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      height: 54px;
      background: linear-gradient(135deg, #2D5A1B, #1B5C5A);
      color: white;
      border: none;
      border-radius: 12px;
      font-size: 15px;
      font-family: 'Sora', sans-serif;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.25s;
      box-shadow: 0 6px 20px rgba(45,90,27,0.35);
      letter-spacing: 0.3px;
    }

    .login-btn:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 10px 28px rgba(45,90,27,0.45);
      background: linear-gradient(135deg, #3A6F24, #226E6C);
    }

    .login-btn:active:not(:disabled) {
      transform: translateY(0);
    }

    .login-btn:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }

    .login-btn .material-icons { font-size: 20px; }

    .spinner {
      width: 20px;
      height: 20px;
      border: 2px solid rgba(255,255,255,0.3);
      border-top-color: white;
      border-radius: 50%;
      animation: spin 0.7s linear infinite;
      flex-shrink: 0;
    }

    @keyframes spin { to { transform: rotate(360deg); } }

    .login-hint {
      margin-top: 20px;
      text-align: center;
      font-size: 12px;
      color: #9AAA9A;
      line-height: 1.6;
      display: flex;
      align-items: flex-start;
      justify-content: center;
      gap: 6px;
    }

    /* DEV HINT - remova em produção */
    .dev-hint {
      margin-top: 20px;
      padding: 14px 16px;
      background: linear-gradient(135deg, #FFFDE7, #FFF8E1);
      border: 1px dashed #F9A825;
      border-radius: 10px;
      font-size: 12px;
    }

    .dev-hint-title {
      font-weight: 600;
      color: #7B5800;
      margin-bottom: 8px;
    }

    .dev-hint-row {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 6px;
      color: #5A4000;
    }

    code {
      background: rgba(0,0,0,0.06);
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 11px;
      font-family: 'Courier New', monospace;
    }

    .badge-admin {
      background: #2D5A1B;
      color: white;
      padding: 2px 8px;
      border-radius: 10px;
      font-size: 10px;
      font-weight: 600;
      font-family: 'Sora', sans-serif;
    }

    .badge-user {
      background: #1B5C5A;
      color: white;
      padding: 2px 8px;
      border-radius: 10px;
      font-size: 10px;
      font-weight: 600;
      font-family: 'Sora', sans-serif;
    }

    /* ===== RESPONSIVE ===== */
    @media (max-width: 900px) {
      .left-panel { display: none; }
      .right-panel { background: none; }
    }

    @media (max-width: 480px) {
      .login-card { padding: 32px 24px; border-radius: 16px; }
    }
  `]
})
export class LoginComponent implements OnInit {
  form!: FormGroup;
  loading = false;
  errorMsg = '';
  showSenha = false;
  loginFocused = false;
  senhaFocused = false;
  returnUrl = '/dashboard';

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    if (this.auth.isLoggedIn()) {
      this.router.navigate(['/dashboard']);
      return;
    }
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/dashboard';
    this.form = this.fb.group({
      login: ['', Validators.required],
      senha: ['', Validators.required]
    });
  }

  onLogin() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.errorMsg = '';

    this.auth.login(this.form.value).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate([this.returnUrl]);
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.message || 'Erro ao autenticar. Tente novamente.';
      }
    });
  }
}
