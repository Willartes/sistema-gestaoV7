import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { NgChartsModule } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { ApiService } from '../../core/services/api.service';
import { ConfigService } from '../../core/services/config.service';
import { DashboardData } from '../../core/models/index';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatIconModule, MatButtonModule, MatDividerModule, NgChartsModule],
  template: `
    <div class="page-header">
      <h1 class="page-title">
        <span class="material-icons">dashboard</span>
        Dashboard – Visão Geral
      </h1>
      <span class="text-muted">Ano de Referência: {{ cfgSvc.ano() }}</span>
    </div>

    @if (data) {
      <!-- CARDS -->
      <div class="grid-6 mb-24">
        <div class="stat-card" style="border-top-color:#2D5A1B">
          <div class="stat-value">{{data.totalColaboradores}}</div>
          <div class="stat-label">👥 Total Colaboradores</div>
          <span class="stat-icon material-icons">people</span>
        </div>
        <div class="stat-card" style="border-top-color:#27AE60">
          <div class="stat-value" style="color:#27AE60">{{data.ativos}}</div>
          <div class="stat-label">✅ Colaboradores Ativos</div>
          <span class="stat-icon material-icons">check_circle</span>
        </div>
        <div class="stat-card" style="border-top-color:#3498DB">
          <div class="stat-value" style="color:#3498DB">{{data.emFerias}}</div>
          <div class="stat-label">🏖️ Em Férias</div>
          <span class="stat-icon material-icons">beach_access</span>
        </div>
        <div class="stat-card" style="border-top-color:#C0392B">
          <div class="stat-value" style="color:#C0392B">{{data.totalAusencias}}</div>
          <div class="stat-label">📋 Total Ausências</div>
          <span class="stat-icon material-icons">event_busy</span>
        </div>
        <div class="stat-card" style="border-top-color:#1B5C5A">
          <div class="stat-value" style="color:#1B5C5A">{{data.contratosVigentes}}</div>
          <div class="stat-label">📄 Contratos Vigentes</div>
          <span class="stat-icon material-icons">description</span>
        </div>
        <div class="stat-card" style="border-top-color:#B8860B">
          <div class="stat-value" style="color:#B8860B">{{data.licencasDisponiveis}}</div>
          <div class="stat-label">🏆 Licenças Disponíveis</div>
          <span class="stat-icon material-icons">emoji_events</span>
        </div>
      </div>

      <!-- CHARTS ROW -->
      <div class="grid-3 mb-24">
        <div class="section-card">
          <div class="section-title">
            <span class="material-icons">donut_large</span> Colaboradores por Setor
          </div>
          <canvas baseChart [data]="setorChartData" [type]="'doughnut'" [options]="doughnutOptions" style="max-height:220px"></canvas>
        </div>
        <div class="section-card">
          <div class="section-title">
            <span class="material-icons">bar_chart</span> Por Tipo de Contrato
          </div>
          <canvas baseChart [data]="contratoChartData" [type]="'bar'" [options]="barOptions" style="max-height:220px"></canvas>
        </div>
        <div class="section-card">
          <div class="section-title">
            <span class="material-icons">pie_chart</span> Tipos de Ausência
          </div>
          <canvas baseChart [data]="ausenciaChartData" [type]="'pie'" [options]="pieOptions" style="max-height:220px"></canvas>
        </div>
      </div>

      <!-- ALERTS + SUMMARY ROW -->
      <div class="grid-2">
        <div class="section-card">
          <div class="section-title">
            <span class="material-icons">notifications_active</span> Alertas e Pendências
          </div>
          <div class="alert-card alert-red">
            <span class="material-icons">warning</span>
            <span>Férias Vencidas: <strong>{{data.feriasVencidas}}</strong></span>
            <a routerLink="/ferias" style="margin-left:auto;font-size:12px;color:inherit">Ver →</a>
          </div>
          <div class="alert-card alert-yellow">
            <span class="material-icons">schedule</span>
            <span>Contratos a Vencer (30 dias): <strong>{{data.contratosVencer30dias}}</strong></span>
            <a routerLink="/contratos" style="margin-left:auto;font-size:12px;color:inherit">Ver →</a>
          </div>
          <div class="alert-card alert-orange">
            <span class="material-icons">emoji_events</span>
            <span>Licenças Prêmio Disponíveis: <strong>{{data.licencasDisponiveis}}</strong></span>
            <a routerLink="/licenca-premio" style="margin-left:auto;font-size:12px;color:inherit">Ver →</a>
          </div>
          <div class="alert-card alert-blue">
            <span class="material-icons">pending</span>
            <span>Ausências Pendentes de Aprovação: <strong>{{data.ausenciasPendentes}}</strong></span>
            <a routerLink="/ausencias" style="margin-left:auto;font-size:12px;color:inherit">Ver →</a>
          </div>
        </div>

        <div class="section-card">
          <div class="section-title">
            <span class="material-icons">summarize</span> Resumo de Frequência Anual
          </div>
          <table style="width:100%;border-collapse:collapse">
            <tr style="background:#F0F4F0">
              <td style="padding:10px;border-bottom:1px solid #E0E8E0;font-weight:500">📅 Total de Presenças</td>
              <td style="padding:10px;border-bottom:1px solid #E0E8E0;text-align:right;font-weight:700;color:#2D5A1B">{{data.resumoFrequencia.totalPres}}</td>
            </tr>
            <tr>
              <td style="padding:10px;border-bottom:1px solid #E0E8E0;font-weight:500">❌ Total Faltas Injustificadas</td>
              <td style="padding:10px;border-bottom:1px solid #E0E8E0;text-align:right;font-weight:700;color:#C0392B">{{data.resumoFrequencia.totalFalt}}</td>
            </tr>
            <tr style="background:#F0F4F0">
              <td style="padding:10px;border-bottom:1px solid #E0E8E0;font-weight:500">📝 Total Faltas Justificadas</td>
              <td style="padding:10px;border-bottom:1px solid #E0E8E0;text-align:right;font-weight:700;color:#C97A1A">{{data.resumoFrequencia.totalFj}}</td>
            </tr>
            <tr>
              <td style="padding:10px;border-bottom:1px solid #E0E8E0;font-weight:500">🏥 Total Atestados</td>
              <td style="padding:10px;border-bottom:1px solid #E0E8E0;text-align:right;font-weight:700;color:#8E44AD">{{data.resumoFrequencia.totalAt}}</td>
            </tr>
            <tr style="background:#E8F5E9">
              <td style="padding:10px;font-weight:600">📊 Média de Frequência</td>
              <td style="padding:10px;text-align:right;font-weight:700;color:#2D5A1B;font-size:18px">{{data.resumoFrequencia.mediaFreq | percent:'1.2-2'}}</td>
            </tr>
          </table>
        </div>
      </div>
    } @else {
      <div style="text-align:center;padding:60px;color:var(--color-text-muted)">
        <span class="material-icons" style="font-size:48px">hourglass_empty</span>
        <p style="margin-top:16px">Carregando dados do dashboard...</p>
      </div>
    }
  `
})
export class DashboardComponent implements OnInit {
  data: DashboardData | null = null;

  setorChartData: ChartData<'doughnut'> = { labels: [], datasets: [] };
  contratoChartData: ChartData<'bar'> = { labels: [], datasets: [] };
  ausenciaChartData: ChartData<'pie'> = { labels: [], datasets: [] };

  doughnutOptions: ChartConfiguration['options'] = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom' } }
  };
  barOptions: ChartConfiguration['options'] = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
  };
  pieOptions: ChartConfiguration['options'] = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom' } }
  };

  constructor(private api: ApiService, public cfgSvc: ConfigService) {}

  ngOnInit() {
    this.api.getDashboardData().subscribe(data => {
      this.data = data;
      this.buildCharts(data);
    });
  }

  buildCharts(data: DashboardData) {
    const colors = ['#2D5A1B','#4A7C3F','#1B5C5A','#B8860B','#C97A1A','#C0392B','#8E44AD'];

    this.setorChartData = {
      labels: Object.keys(data.porSetor),
      datasets: [{ data: Object.values(data.porSetor), backgroundColor: colors }]
    };

    const tiposContrato = ['CLT','Estatutário','Temporário','Comissionado','Estagiário'];
    this.contratoChartData = {
      labels: tiposContrato,
      datasets: [{
        data: tiposContrato.map(t => data.porTipoContrato[t] || 0),
        backgroundColor: colors
      }]
    };

    this.ausenciaChartData = {
      labels: Object.keys(data.porTipoAusencia),
      datasets: [{ data: Object.values(data.porTipoAusencia), backgroundColor: colors }]
    };
  }
}
