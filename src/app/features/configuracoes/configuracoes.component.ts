import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { ApiService } from '../../core/services/api.service';
import { FreqCodesService, FreqCode } from '../../core/services/freq-codes.service';
import { ConfigService } from '../../core/services/config.service';
import { Configuracoes } from '../../core/models/index';

@Component({
  selector: 'app-configuracoes',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule,
    MatFormFieldModule, MatInputModule, MatButtonModule,
    MatIconModule, MatSnackBarModule, MatCardModule,
    MatDividerModule, MatTooltipModule, MatCheckboxModule
  ],
  template: `
    <div class="page-header">
      <h1 class="page-title"><span class="material-icons">settings</span> Configurações do Sistema</h1>
    </div>

    @if (config) {
      <div class="config-layout">

        <!-- COLUNA ESQUERDA -->
        <div class="config-col">

          <!-- PARÂMETROS GERAIS -->
          <div class="section-card">
            <div class="section-title"><span class="material-icons">tune</span> Parâmetros Gerais</div>
            <form [formGroup]="form" (ngSubmit)="saveConfig()">
              <div class="param-grid">
                <mat-form-field appearance="outline">
                  <mat-label>Ano de Referência</mat-label>
                  <input matInput type="number" formControlName="anoReferencia">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Carga Horária Diária (h)</mat-label>
                  <input matInput type="number" formControlName="cargaHorariaDiaria">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Dias Úteis / Mês (média)</mat-label>
                  <input matInput type="number" formControlName="diasUteisMes">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>% Frequência Mínima</mat-label>
                  <input matInput type="number" step="0.01" formControlName="percFrequenciaMinima">
                  <mat-hint>0,75 = 75%</mat-hint>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Limite Faltas Injust./Mês</mat-label>
                  <input matInput type="number" formControlName="limiteFaltasInjustasMes">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Dias Férias Anuais</mat-label>
                  <input matInput type="number" formControlName="diasFeriasAnuais">
                </mat-form-field>
                <mat-form-field appearance="outline" style="grid-column:1/-1">
                  <mat-label>Dias Licença Prêmio</mat-label>
                  <input matInput type="number" formControlName="diasLicencaPremio">
                </mat-form-field>
              </div>
              <button mat-raised-button type="submit"
                style="background:var(--color-primary);color:white;width:100%;margin-top:4px">
                <mat-icon>save</mat-icon> Salvar Parâmetros
              </button>
            </form>
          </div>

          <!-- SETORES -->
          <div class="section-card">
            <div class="section-title"><span class="material-icons">business</span> Setores</div>
            <div class="chips-wrap">
              @for (s of config.setores; track s; let i = $index) {
                <div class="chip chip-green">
                  <span>{{s}}</span>
                  <button class="chip-remove" (click)="removeSetor(i)" matTooltip="Remover">
                    <span class="material-icons">close</span>
                  </button>
                </div>
              }
            </div>
            <div class="add-row">
              <input class="add-input" [(ngModel)]="novoSetor" placeholder="Novo setor..."
                (keyup.enter)="addSetor()">
              <button class="add-btn btn-green" (click)="addSetor()">
                <span class="material-icons">add</span> Adicionar
              </button>
            </div>
          </div>

          <!-- CARGOS -->
          <div class="section-card">
            <div class="section-title"><span class="material-icons">badge</span> Cargos</div>
            <div class="list-items">
              @for (c of config.cargos; track c; let i = $index) {
                <div class="list-item">
                  <span class="material-icons" style="color:var(--color-accent);font-size:18px">work</span>
                  <span>{{c}}</span>
                  <button class="icon-btn-danger" (click)="removeCargo(i)" matTooltip="Remover">
                    <span class="material-icons">delete</span>
                  </button>
                </div>
              }
            </div>
            <div class="add-row">
              <input class="add-input" [(ngModel)]="novoCargo" placeholder="Novo cargo..."
                (keyup.enter)="addCargo()">
              <button class="add-btn btn-accent" (click)="addCargo()">
                <span class="material-icons">add</span> Adicionar
              </button>
            </div>
          </div>

          <!-- STATUS COLABORADOR -->
          <div class="section-card">
            <div class="section-title"><span class="material-icons">person_pin</span> Status de Colaboradores</div>
            <div class="chips-wrap">
              @for (s of config.statusColaborador; track s; let i = $index) {
                <div class="chip chip-blue">
                  <span>{{s}}</span>
                  <button class="chip-remove" (click)="removeStatus(i)" matTooltip="Remover">
                    <span class="material-icons">close</span>
                  </button>
                </div>
              }
            </div>
            <div class="add-row">
              <input class="add-input" [(ngModel)]="novoStatus" placeholder="Novo status..."
                (keyup.enter)="addStatus()">
              <button class="add-btn btn-teal" (click)="addStatus()">
                <span class="material-icons">add</span> Adicionar
              </button>
            </div>
          </div>
        </div>

        <!-- COLUNA DIREITA — CÓDIGOS DE FREQUÊNCIA -->
        <div class="config-col">
          <div class="section-card codes-card">
            <div class="section-title">
              <span class="material-icons">legend_toggle</span>
              Códigos de Frequência
              <span class="badge-count">{{ freqCodes().length }}</span>
            </div>
            <p class="codes-desc">
              Os códigos aqui definidos aparecem automaticamente no seletor da escala mensal de frequência.
              Códigos marcados com 🔒 são fixos do sistema e não podem ser removidos, mas podem ser editados.
            </p>

            <!-- LISTA DE CÓDIGOS -->
            <div class="codes-list">
              @for (c of freqCodes(); track c.code) {
                <div class="code-row" [class.code-editing]="editingCode === c.code">

                  @if (editingCode === c.code) {
                    <!-- MODO EDIÇÃO -->
                    <div class="code-edit-form">
                      <div class="code-edit-header">
                        <div class="code-badge-preview" [style.background]="editForm.bg" [style.color]="editForm.fg">
                          {{ c.code }}
                        </div>
                        <strong style="font-size:14px">Editando: {{ c.code }}</strong>
                        @if (c.fixo) { <span class="fixo-badge">🔒 Fixo</span> }
                      </div>
                      <div class="edit-fields">
                        <div class="edit-field">
                          <label>Descrição *</label>
                          <input class="edit-input" [(ngModel)]="editForm.label"
                            placeholder="Ex: Presente">
                        </div>
                        <div class="edit-field edit-colors">
                          <label>Cor de fundo</label>
                          <div class="color-pick">
                            <input type="color" [(ngModel)]="editForm.bg" class="color-input">
                            <input class="edit-input color-hex" [(ngModel)]="editForm.bg"
                              placeholder="#D4EDDA" maxlength="7">
                          </div>
                        </div>
                        <div class="edit-field edit-colors">
                          <label>Cor do texto</label>
                          <div class="color-pick">
                            <input type="color" [(ngModel)]="editForm.fg" class="color-input">
                            <input class="edit-input color-hex" [(ngModel)]="editForm.fg"
                              placeholder="#155724" maxlength="7">
                          </div>
                        </div>
                        <div class="edit-field edit-checks">
                          <label style="font-size:12px;font-weight:600;color:var(--color-text-muted)">Regra de cálculo do %FREQ</label>
                          <label class="check-label">
                            <input type="checkbox" [(ngModel)]="editForm.contaPresenca"
                              (change)="onPresencaChange()">
                            Conta como presença (numerador)
                          </label>
                          <label class="check-label">
                            <input type="checkbox" [(ngModel)]="editForm.contaFalta"
                              (change)="onFaltaChange()">
                            Conta no denominador (trabalhável)
                          </label>
                        </div>
                      </div>
                      <div class="edit-actions">
                        <button class="edit-cancel" (click)="cancelEdit()">Cancelar</button>
                        <button class="edit-save" (click)="saveEdit(c.code)">
                          <span class="material-icons">check</span> Salvar
                        </button>
                      </div>
                    </div>

                  } @else {
                    <!-- MODO VISUALIZAÇÃO -->
                    <div class="code-badge" [style.background]="c.bg" [style.color]="c.fg">
                      {{ c.code }}
                    </div>
                    <div class="code-info">
                      <span class="code-label">{{ c.label }}</span>
                      <div class="code-meta">
                        @if (c.contaPresenca) {
                          <span class="meta-tag meta-green">✓ Presença</span>
                        }
                        @if (c.contaFalta && !c.contaPresenca) {
                          <span class="meta-tag meta-orange">± Denominador</span>
                        }
                        @if (!c.contaPresenca && !c.contaFalta) {
                          <span class="meta-tag meta-gray">– Neutro</span>
                        }
                        @if (c.fixo) {
                          <span class="meta-tag meta-lock">🔒 Fixo</span>
                        }
                      </div>
                    </div>
                    <div class="code-actions">
                      <button class="icon-btn-edit" (click)="startEdit(c)" matTooltip="Editar código">
                        <span class="material-icons">edit</span>
                      </button>
                      @if (!c.fixo) {
                        <button class="icon-btn-danger" (click)="removerCodigo(c.code)"
                          matTooltip="Remover código">
                          <span class="material-icons">delete</span>
                        </button>
                      }
                    </div>
                  }
                </div>
              }
            </div>

            <!-- FORMULÁRIO NOVO CÓDIGO -->
            <div class="new-code-section">
              <div class="new-code-title">
                <span class="material-icons">add_circle</span>
                Adicionar Novo Código
              </div>

              @if (addError) {
                <div class="add-error">
                  <span class="material-icons">error_outline</span> {{ addError }}
                </div>
              }

              <div class="new-code-form">
                <div class="new-code-sigla">
                  <label>Sigla *</label>
                  <input class="edit-input sigla-input" [(ngModel)]="novoCode.code"
                    placeholder="Ex: LC" maxlength="4"
                    style="text-transform:uppercase"
                    (input)="novoCode.code = novoCode.code.toUpperCase()">
                  <span class="sigla-hint">Máx. 4 letras/números</span>
                </div>
                <div style="flex:2">
                  <label>Descrição *</label>
                  <input class="edit-input" [(ngModel)]="novoCode.label"
                    placeholder="Ex: Licença Capacitação">
                </div>
                <div class="new-code-colors">
                  <label>Cor fundo</label>
                  <div class="color-pick">
                    <input type="color" [(ngModel)]="novoCode.bg" class="color-input">
                    <input class="edit-input color-hex" [(ngModel)]="novoCode.bg" maxlength="7">
                  </div>
                </div>
                <div class="new-code-colors">
                  <label>Cor texto</label>
                  <div class="color-pick">
                    <input type="color" [(ngModel)]="novoCode.fg" class="color-input">
                    <input class="edit-input color-hex" [(ngModel)]="novoCode.fg" maxlength="7">
                  </div>
                </div>
              </div>

              <!-- Preview -->
              <div class="new-code-preview">
                <span class="preview-label">Preview:</span>
                <span class="code-badge"
                  [style.background]="novoCode.bg"
                  [style.color]="novoCode.fg">
                  {{ novoCode.code || '??' }}
                </span>
                <span style="font-size:13px;color:var(--color-text-muted)">{{ novoCode.label || 'Descrição...' }}</span>
              </div>

              <div class="new-code-checks">
                <label class="check-label">
                  <input type="checkbox" [(ngModel)]="novoCode.contaPresenca"
                    (change)="onNovoPresencaChange()">
                  Conta como presença (numerador do %FREQ)
                </label>
                <label class="check-label">
                  <input type="checkbox" [(ngModel)]="novoCode.contaFalta"
                    (change)="onNovoFaltaChange()">
                  Conta no denominador do %FREQ (dia trabalhável)
                </label>
              </div>

              <button class="add-code-btn" (click)="adicionarCodigo()">
                <span class="material-icons">add</span>
                Adicionar Código à Escala de Frequência
              </button>
            </div>
          </div>

          <!-- INFO SISTEMA -->
          <div class="section-card">
            <div class="section-title"><span class="material-icons">info</span> Informações do Sistema</div>
            <table style="width:100%;border-collapse:collapse">
              @for (info of sysInfo; track info.label) {
                <tr>
                  <td style="padding:9px 10px;border-bottom:1px solid #E8EDE8;color:var(--color-text-muted);font-size:13px">{{info.label}}</td>
                  <td style="padding:9px 10px;border-bottom:1px solid #E8EDE8;font-weight:500;font-size:13px">{{info.value}}</td>
                </tr>
              }
            </table>
          </div>
        </div>
      </div>
    } @else {
      <div style="text-align:center;padding:60px;color:var(--color-text-muted)">
        <span class="material-icons" style="font-size:48px">hourglass_empty</span>
        <p style="margin-top:12px">Carregando configurações...</p>
      </div>
    }
  `,
  styles: [`
    .config-layout {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      align-items: start;
    }
    @media (max-width: 1100px) {
      .config-layout { grid-template-columns: 1fr; }
    }
    .config-col { display: flex; flex-direction: column; gap: 20px; }

    .param-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 12px; }

    /* chips */
    .chips-wrap { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
    .chip { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 16px; font-size: 13px; }
    .chip-green { background: #E8F5E9; color: #1A4A1A; border: 1px solid #B8DDB8; }
    .chip-blue  { background: #E3F2FD; color: #0D3A6E; border: 1px solid #90CAF9; }
    .chip-remove {
      background: none; border: none; cursor: pointer; padding: 0; line-height: 1;
      display: flex; align-items: center; color: var(--color-danger); opacity: 0.7;
    }
    .chip-remove:hover { opacity: 1; }
    .chip-remove .material-icons { font-size: 14px; }

    /* add row */
    .add-row { display: flex; gap: 8px; }
    .add-input {
      flex: 1; height: 42px; padding: 0 12px;
      border: 1.5px solid #D0DDD0; border-radius: 8px;
      font-size: 14px; font-family: 'Roboto', sans-serif;
      outline: none; transition: border-color 0.2s;
    }
    .add-input:focus { border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(45,90,27,0.08); }
    .add-btn {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 0 16px; height: 42px; border: none; border-radius: 8px;
      font-size: 13px; font-weight: 600; cursor: pointer; white-space: nowrap;
      font-family: 'Roboto', sans-serif; transition: all 0.15s;
    }
    .add-btn .material-icons { font-size: 18px; }
    .btn-green { background: var(--color-primary); color: white; }
    .btn-green:hover { background: #3A6F24; }
    .btn-accent { background: var(--color-accent); color: white; }
    .btn-accent:hover { background: #9A7000; }
    .btn-teal { background: #1B5C5A; color: white; }
    .btn-teal:hover { background: #144542; }

    /* list items */
    .list-items { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
    .list-item {
      display: flex; align-items: center; gap: 10px;
      padding: 8px 12px; background: #FAFBFA;
      border: 1px solid #E8EDE8; border-radius: 6px;
      font-size: 14px;
    }
    .list-item span:nth-child(2) { flex: 1; }

    /* icon buttons */
    .icon-btn-edit {
      background: none; border: none; cursor: pointer;
      color: #1B5C5A; padding: 4px; border-radius: 4px;
      display: flex; align-items: center; transition: background 0.15s;
    }
    .icon-btn-edit:hover { background: #E0F2F1; }
    .icon-btn-edit .material-icons { font-size: 18px; }
    .icon-btn-danger {
      background: none; border: none; cursor: pointer;
      color: var(--color-danger); padding: 4px; border-radius: 4px;
      display: flex; align-items: center; transition: background 0.15s;
      margin-left: auto;
    }
    .icon-btn-danger:hover { background: #FDEDEC; }
    .icon-btn-danger .material-icons { font-size: 18px; }

    /* CÓDIGOS CARD */
    .codes-card { }
    .badge-count {
      margin-left: auto; background: var(--color-primary); color: white;
      font-size: 11px; padding: 2px 8px; border-radius: 10px;
    }
    .codes-desc {
      font-size: 12px; color: var(--color-text-muted);
      background: #F5F7F5; border-radius: 6px; padding: 10px 12px;
      margin-bottom: 16px; line-height: 1.6;
    }

    /* CODES LIST */
    .codes-list { display: flex; flex-direction: column; gap: 6px; margin-bottom: 20px; }
    .code-row {
      display: flex; align-items: center; gap: 10px;
      padding: 8px 10px; border-radius: 8px;
      border: 1.5px solid #E8EDE8; background: #FAFBFA;
      transition: all 0.15s;
    }
    .code-row:hover { border-color: #C0D8C0; background: white; }
    .code-editing { border-color: var(--color-primary) !important; background: white !important; }

    .code-badge {
      display: inline-flex; align-items: center; justify-content: center;
      min-width: 40px; height: 28px; padding: 0 8px;
      border-radius: 5px; font-size: 12px; font-weight: 700;
      flex-shrink: 0; letter-spacing: 0.3px;
    }
    .code-info { flex: 1; display: flex; flex-direction: column; gap: 3px; }
    .code-label { font-size: 13px; font-weight: 500; color: var(--color-text); }
    .code-meta  { display: flex; gap: 6px; flex-wrap: wrap; }
    .meta-tag {
      font-size: 10px; padding: 1px 6px; border-radius: 8px;
      font-weight: 600; letter-spacing: 0.3px;
    }
    .meta-green  { background: #D4EDDA; color: #155724; }
    .meta-orange { background: #FFE0B2; color: #7B3800; }
    .meta-gray   { background: #F2F3F4; color: #5A5A5A; }
    .meta-lock   { background: #F5F5F5; color: #888; }

    .code-actions { display: flex; gap: 4px; flex-shrink: 0; }
    .fixo-badge {
      font-size: 11px; color: #888;
      background: #F5F5F5; padding: 2px 8px; border-radius: 8px;
    }

    /* EDIT FORM */
    .code-edit-form { width: 100%; }
    .code-edit-header {
      display: flex; align-items: center; gap: 10px;
      margin-bottom: 12px; padding-bottom: 10px;
      border-bottom: 1px solid #E8EDE8;
    }
    .code-badge-preview {
      display: inline-flex; align-items: center; justify-content: center;
      min-width: 44px; height: 32px; padding: 0 10px;
      border-radius: 6px; font-size: 13px; font-weight: 700;
    }
    .edit-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .edit-field { display: flex; flex-direction: column; gap: 4px; }
    .edit-field label { font-size: 11px; font-weight: 600; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
    .edit-colors { }
    .edit-checks { grid-column: 1 / -1; }
    .edit-input {
      height: 36px; padding: 0 10px;
      border: 1.5px solid #D0DDD0; border-radius: 6px;
      font-size: 13px; font-family: 'Roboto', sans-serif;
      outline: none; transition: border-color 0.2s; width: 100%;
    }
    .edit-input:focus { border-color: var(--color-primary); }
    .color-pick { display: flex; gap: 6px; align-items: center; }
    .color-input {
      width: 36px; height: 36px; border: 1.5px solid #D0DDD0;
      border-radius: 6px; cursor: pointer; padding: 2px;
      background: white;
    }
    .color-hex { flex: 1; font-family: monospace; font-size: 12px; }
    .sigla-input { text-transform: uppercase; font-weight: 700; font-size: 15px; text-align: center; width: 80px; }
    .sigla-hint { font-size: 10px; color: var(--color-text-muted); }
    .check-label {
      display: flex; align-items: center; gap: 8px;
      font-size: 13px; cursor: pointer; color: var(--color-text);
      margin-bottom: 4px;
    }
    .check-label input { cursor: pointer; }
    .edit-actions { display: flex; gap: 8px; justify-content: flex-end; margin-top: 12px; }
    .edit-cancel {
      padding: 7px 16px; border: 1.5px solid #D0DDD0;
      border-radius: 6px; background: white; cursor: pointer;
      font-size: 13px; font-family: 'Roboto', sans-serif;
    }
    .edit-save {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 7px 16px; background: var(--color-primary); color: white;
      border: none; border-radius: 6px; cursor: pointer;
      font-size: 13px; font-weight: 600; font-family: 'Roboto', sans-serif;
    }
    .edit-save .material-icons { font-size: 16px; }

    /* NEW CODE */
    .new-code-section {
      border-top: 2px dashed #D0DDD0;
      padding-top: 20px;
    }
    .new-code-title {
      display: flex; align-items: center; gap: 8px;
      font-size: 14px; font-weight: 600; color: var(--color-primary);
      margin-bottom: 12px;
    }
    .new-code-title .material-icons { color: var(--color-accent); }
    .add-error {
      display: flex; align-items: center; gap: 8px;
      background: #FDEDEC; border: 1px solid #F5B7B1;
      border-radius: 8px; padding: 10px 14px;
      font-size: 13px; color: var(--color-danger); margin-bottom: 12px;
    }
    .add-error .material-icons { font-size: 18px; flex-shrink: 0; }
    .new-code-form {
      display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 12px;
    }
    .new-code-sigla { display: flex; flex-direction: column; gap: 4px; }
    .new-code-sigla label { font-size: 11px; font-weight: 600; color: var(--color-text-muted); text-transform: uppercase; }
    .new-code-colors { display: flex; flex-direction: column; gap: 4px; }
    .new-code-colors label { font-size: 11px; font-weight: 600; color: var(--color-text-muted); text-transform: uppercase; }
    .new-code-form > div > input { /* descrição */ }
    .new-code-form label { font-size: 11px; font-weight: 600; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 4px; }
    .new-code-preview {
      display: flex; align-items: center; gap: 10px;
      padding: 10px 14px; background: #F5F7F5;
      border-radius: 8px; margin-bottom: 12px;
    }
    .preview-label { font-size: 12px; color: var(--color-text-muted); }
    .new-code-checks { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
    .add-code-btn {
      display: flex; align-items: center; justify-content: center; gap: 8px;
      width: 100%; height: 46px;
      background: linear-gradient(135deg, var(--color-primary), #1B5C5A);
      color: white; border: none; border-radius: 10px;
      font-size: 14px; font-weight: 600; cursor: pointer;
      font-family: 'Roboto', sans-serif;
      box-shadow: 0 4px 14px rgba(45,90,27,0.3);
      transition: all 0.2s;
    }
    .add-code-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 18px rgba(45,90,27,0.4); }
    .add-code-btn .material-icons { font-size: 20px; }
  `]
})
export class ConfiguracoesComponent implements OnInit {
  config: Configuracoes | null = null;
  form!: FormGroup;
  novoSetor = ''; novoCargo = ''; novoStatus = '';

  // Códigos via signal do serviço — reativo
  freqCodes = this.freqSvc.codes;

  editingCode: string | null = null;
  editForm: { label: string; bg: string; fg: string; contaPresenca: boolean; contaFalta: boolean } = {
    label: '', bg: '#FFFFFF', fg: '#000000', contaPresenca: false, contaFalta: false
  };

  novoCode: { code: string; label: string; bg: string; fg: string; contaPresenca: boolean; contaFalta: boolean } = {
    code: '', label: '', bg: '#E2E3E5', fg: '#383D41', contaPresenca: false, contaFalta: false
  };
  addError = '';

  sysInfo = [
    { label: 'Sistema', value: 'Sistema Integrado de Gestão de RH – Central de Ambulância' },
    { label: 'Versão',  value: '1.1.0' },
    { label: 'Tecnologias', value: 'Angular 17 + Angular Material + ng2-charts + json-server' },
    { label: 'Backend', value: 'json-server (http://localhost:3000)' },
  ];

  constructor(
    private api: ApiService,
    private fb: FormBuilder,
    private snack: MatSnackBar,
    public freqSvc: FreqCodesService,
    private cfgSvc: ConfigService
  ) {}

  ngOnInit() {
    this.api.getConfiguracoes().subscribe(c => {
      this.config = c;
      this.form = this.fb.group({
        anoReferencia:         [c.anoReferencia, Validators.required],
        cargaHorariaDiaria:    [c.cargaHorariaDiaria, [Validators.required, Validators.min(1)]],
        diasUteisMes:          [c.diasUteisMes, [Validators.required, Validators.min(1)]],
        percFrequenciaMinima:  [c.percFrequenciaMinima, [Validators.required, Validators.min(0), Validators.max(1)]],
        limiteFaltasInjustasMes: [c.limiteFaltasInjustasMes, Validators.required],
        diasFeriasAnuais:      [c.diasFeriasAnuais, Validators.required],
        diasLicencaPremio:     [c.diasLicencaPremio, Validators.required]
      });
    });
  }

  saveConfig() {
    if (!this.config || this.form.invalid) return;
    const updated = { ...this.config, ...this.form.value };
    this.api.updateConfiguracoes(updated).subscribe(() => {
      this.config = updated;
      // Atualiza o signal reativo do ConfigService para que toda a aplicação
      // reflita imediatamente o novo ano (inclusive Fevereiro com bissexto)
      this.cfgSvc.setAno(updated.anoReferencia);
      const bissexto = this.cfgSvc.isBissexto(updated.anoReferencia);
      const msg = bissexto
        ? `Parâmetros salvos! Ano ${updated.anoReferencia} é BISSEXTO — Fevereiro terá 29 dias.`
        : `Parâmetros salvos! Ano ${updated.anoReferencia} configurado.`;
      this.snack.open(msg, '', { duration: 4000 });
    });
  }

  // ---- EDITAR CÓDIGO ----
  startEdit(c: FreqCode) {
    this.editingCode = c.code;
    this.editForm = { label: c.label, bg: c.bg, fg: c.fg, contaPresenca: c.contaPresenca, contaFalta: c.contaFalta };
  }
  cancelEdit() { this.editingCode = null; }
  saveEdit(code: string) {
    this.freqSvc.editar(code, this.editForm);
    this.editingCode = null;
    this.snack.open(`Código "${code}" atualizado! A escala de frequência já reflete a mudança.`, '', { duration: 3000 });
  }
  onPresencaChange() { if (this.editForm.contaPresenca) this.editForm.contaFalta = false; }
  onFaltaChange()    { if (this.editForm.contaFalta) this.editForm.contaPresenca = false; }

  // ---- NOVO CÓDIGO ----
  adicionarCodigo() {
    this.addError = '';
    const err = this.freqSvc.adicionar(this.novoCode);
    if (err) { this.addError = err; return; }
    this.snack.open(
      `✅ Código "${this.novoCode.code.toUpperCase()}" adicionado! Já aparece na escala mensal.`,
      '', { duration: 4000 }
    );
    this.novoCode = { code: '', label: '', bg: '#E2E3E5', fg: '#383D41', contaPresenca: false, contaFalta: false };
  }
  onNovoPresencaChange() { if (this.novoCode.contaPresenca) this.novoCode.contaFalta = false; }
  onNovoFaltaChange()    { if (this.novoCode.contaFalta) this.novoCode.contaPresenca = false; }

  // ---- REMOVER CÓDIGO ----
  removerCodigo(code: string) {
    const err = this.freqSvc.remover(code);
    if (err) { this.snack.open(err, '', { duration: 3000 }); return; }
    this.snack.open(`Código "${code}" removido.`, '', { duration: 2000 });
  }

  // ---- SETORES / CARGOS / STATUS ----
  addSetor() {
    if (!this.novoSetor.trim() || !this.config) return;
    this.config.setores = [...this.config.setores, this.novoSetor.trim()];
    this.api.updateConfiguracoes(this.config).subscribe(() => { this.novoSetor = ''; this.snack.open('Setor adicionado!', '', { duration: 1500 }); });
  }
  removeSetor(i: number) {
    if (!this.config) return;
    this.config.setores = this.config.setores.filter((_, idx) => idx !== i);
    this.api.updateConfiguracoes(this.config).subscribe(() => this.snack.open('Setor removido!', '', { duration: 1500 }));
  }
  addCargo() {
    if (!this.novoCargo.trim() || !this.config) return;
    this.config.cargos = [...this.config.cargos, this.novoCargo.trim()];
    this.api.updateConfiguracoes(this.config).subscribe(() => { this.novoCargo = ''; this.snack.open('Cargo adicionado!', '', { duration: 1500 }); });
  }
  removeCargo(i: number) {
    if (!this.config) return;
    this.config.cargos = this.config.cargos.filter((_, idx) => idx !== i);
    this.api.updateConfiguracoes(this.config).subscribe(() => this.snack.open('Cargo removido!', '', { duration: 1500 }));
  }
  addStatus() {
    if (!this.novoStatus.trim() || !this.config) return;
    this.config.statusColaborador = [...this.config.statusColaborador, this.novoStatus.trim()];
    this.api.updateConfiguracoes(this.config).subscribe(() => { this.novoStatus = ''; this.snack.open('Status adicionado!', '', { duration: 1500 }); });
  }
  removeStatus(i: number) {
    if (!this.config) return;
    this.config.statusColaborador = this.config.statusColaborador.filter((_, idx) => idx !== i);
    this.api.updateConfiguracoes(this.config).subscribe(() => this.snack.open('Status removido!', '', { duration: 1500 }));
  }
}
