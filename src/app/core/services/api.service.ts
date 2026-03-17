import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, map, of } from 'rxjs';
import {
  Colaborador, Contrato, FrequenciaMensal, FrequenciaConsolidada,
  Ausencia, Ferias, LicencaPremio, CestaBasica, Configuracoes, DashboardData
} from '../models/index';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  // Configurações
  getConfiguracoes(): Observable<Configuracoes> {
    return this.http.get<Configuracoes>(`${this.base}/configuracoes`);
  }
  updateConfiguracoes(data: Configuracoes): Observable<Configuracoes> {
    return this.http.put<Configuracoes>(`${this.base}/configuracoes`, data);
  }

  // Colaboradores
  getColaboradores(): Observable<Colaborador[]> {
    return this.http.get<Colaborador[]>(`${this.base}/colaboradores`);
  }
  getColaborador(id: number): Observable<Colaborador> {
    return this.http.get<Colaborador>(`${this.base}/colaboradores/${id}`);
  }
  createColaborador(data: Omit<Colaborador,'id'>): Observable<Colaborador> {
    return this.http.post<Colaborador>(`${this.base}/colaboradores`, data);
  }
  updateColaborador(id: number, data: Colaborador): Observable<Colaborador> {
    return this.http.put<Colaborador>(`${this.base}/colaboradores/${id}`, data);
  }
  deleteColaborador(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/colaboradores/${id}`);
  }

  // Contratos
  getContratos(): Observable<Contrato[]> {
    return this.http.get<Contrato[]>(`${this.base}/contratos`);
  }
  getContrato(id: number): Observable<Contrato> {
    return this.http.get<Contrato>(`${this.base}/contratos/${id}`);
  }
  createContrato(data: Omit<Contrato,'id'>): Observable<Contrato> {
    return this.http.post<Contrato>(`${this.base}/contratos`, data);
  }
  updateContrato(id: number, data: Contrato): Observable<Contrato> {
    return this.http.put<Contrato>(`${this.base}/contratos/${id}`, data);
  }
  deleteContrato(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/contratos/${id}`);
  }

  // Frequência Mensal
  getFrequenciasMensais(): Observable<FrequenciaMensal[]> {
    return this.http.get<FrequenciaMensal[]>(`${this.base}/frequenciasMensais`);
  }
  getFrequenciaMes(mes: number, ano: number): Observable<FrequenciaMensal[]> {
    return this.http.get<FrequenciaMensal[]>(`${this.base}/frequenciasMensais?mes=${mes}&ano=${ano}`);
  }
  updateFrequencia(id: number, data: FrequenciaMensal): Observable<FrequenciaMensal> {
    return this.http.put<FrequenciaMensal>(`${this.base}/frequenciasMensais/${id}`, data);
  }
  createFrequencia(data: Omit<FrequenciaMensal,'id'>): Observable<FrequenciaMensal> {
    return this.http.post<FrequenciaMensal>(`${this.base}/frequenciasMensais`, data);
  }

  // Frequência Consolidada
  getFrequenciaConsolidada(): Observable<FrequenciaConsolidada[]> {
    return this.http.get<FrequenciaConsolidada[]>(`${this.base}/frequenciaConsolidada`);
  }

  // Ausências
  getAusencias(): Observable<Ausencia[]> {
    return this.http.get<Ausencia[]>(`${this.base}/ausencias`);
  }
  createAusencia(data: Omit<Ausencia,'id'>): Observable<Ausencia> {
    return this.http.post<Ausencia>(`${this.base}/ausencias`, data);
  }
  updateAusencia(id: number, data: Ausencia): Observable<Ausencia> {
    return this.http.put<Ausencia>(`${this.base}/ausencias/${id}`, data);
  }
  deleteAusencia(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/ausencias/${id}`);
  }

  // Férias
  getFerias(): Observable<Ferias[]> {
    return this.http.get<Ferias[]>(`${this.base}/ferias`);
  }
  createFerias(data: Omit<Ferias,'id'>): Observable<Ferias> {
    return this.http.post<Ferias>(`${this.base}/ferias`, data);
  }
  updateFerias(id: number, data: Ferias): Observable<Ferias> {
    return this.http.put<Ferias>(`${this.base}/ferias/${id}`, data);
  }
  deleteFerias(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/ferias/${id}`);
  }

  // Licença Prêmio
  getLicencasPremio(): Observable<LicencaPremio[]> {
    return this.http.get<LicencaPremio[]>(`${this.base}/licencasPremio`);
  }
  createLicencaPremio(data: Omit<LicencaPremio,'id'>): Observable<LicencaPremio> {
    return this.http.post<LicencaPremio>(`${this.base}/licencasPremio`, data);
  }
  updateLicencaPremio(id: number, data: LicencaPremio): Observable<LicencaPremio> {
    return this.http.put<LicencaPremio>(`${this.base}/licencasPremio/${id}`, data);
  }
  deleteLicencaPremio(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/licencasPremio/${id}`);
  }

  // Cesta Básica
  getCestasBasicas(): Observable<CestaBasica[]> {
    return this.http.get<CestaBasica[]>(`${this.base}/cestasBasicas`);
  }
  createCestaBasica(data: Omit<CestaBasica,'id'>): Observable<CestaBasica> {
    return this.http.post<CestaBasica>(`${this.base}/cestasBasicas`, data);
  }
  updateCestaBasica(id: number, data: CestaBasica): Observable<CestaBasica> {
    return this.http.put<CestaBasica>(`${this.base}/cestasBasicas/${id}`, data);
  }
  deleteCestaBasica(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/cestasBasicas/${id}`);
  }

  // Dashboard computed
  getDashboardData(): Observable<DashboardData> {
    return forkJoin({
      colaboradores: this.getColaboradores(),
      contratos: this.getContratos(),
      ausencias: this.getAusencias(),
      ferias: this.getFerias(),
      licencas: this.getLicencasPremio(),
      consolidada: this.getFrequenciaConsolidada()
    }).pipe(
      map(({ colaboradores, contratos, ausencias, ferias, licencas, consolidada }) => {
        const hoje = new Date();

        const porSetor: { [k: string]: number } = {};
        const porTipo: { [k: string]: number } = {};
        const porAusencia: { [k: string]: number } = {};

        colaboradores.forEach(c => {
          porSetor[c.setor] = (porSetor[c.setor] || 0) + 1;
          porTipo[c.tipoContrato] = (porTipo[c.tipoContrato] || 0) + 1;
        });

        ausencias.forEach(a => {
          porAusencia[a.tipoAusencia] = (porAusencia[a.tipoAusencia] || 0) + 1;
        });

        const contratosVencer = contratos.filter(c => {
          if (!c.dataFim || c.status !== 'Vigente') return false;
          const dias = Math.ceil((new Date(c.dataFim).getTime() - hoje.getTime()) / 86400000);
          return dias >= 0 && dias <= 30;
        }).length;

        const feriasVencidas = ferias.filter(f => {
          if (!f.direitoEm || f.diasRestantes <= 0) return false;
          return new Date(f.direitoEm) < hoje && f.status !== 'Concluído';
        }).length;

        const totalPres = consolidada.reduce((s, r) => s + r.pres, 0);
        const totalFalt = consolidada.reduce((s, r) => s + r.falt, 0);
        const totalFj = consolidada.reduce((s, r) => s + r.fj, 0);
        const totalAt = consolidada.reduce((s, r) => s + r.at, 0);
        const mediaFreq = consolidada.reduce((s, r) => s + r.percFreq, 0) / (consolidada.length || 1);

        return {
          totalColaboradores: colaboradores.length,
          ativos: colaboradores.filter(c => c.status === 'Ativo').length,
          emFerias: colaboradores.filter(c => c.status === 'Férias').length,
          totalAusencias: ausencias.length,
          contratosVigentes: contratos.filter(c => c.status === 'Vigente').length,
          licencasDisponiveis: licencas.filter(l => l.status === 'Disponível').length,
          contratosVencer30dias: contratosVencer,
          feriasVencidas,
          ausenciasPendentes: ausencias.filter(a => a.statusAprovacao === 'Registrado').length,
          porSetor,
          porTipoContrato: porTipo,
          porTipoAusencia: porAusencia,
          resumoFrequencia: { totalPres, totalFalt, totalFj, totalAt, mediaFreq }
        } as DashboardData;
      })
    );
  }
}
