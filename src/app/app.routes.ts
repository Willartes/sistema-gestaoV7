import { Routes } from '@angular/router';
import { authGuard, adminGuard, configGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./features/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'usuarios',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./features/usuarios/usuarios.component').then(m => m.UsuariosComponent)
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'colaboradores',
    canActivate: [authGuard],
    loadComponent: () => import('./features/colaboradores/colaboradores.component').then(m => m.ColaboradoresComponent)
  },
  {
    path: 'contratos',
    canActivate: [authGuard],
    loadComponent: () => import('./features/contratos/contratos.component').then(m => m.ContratosComponent)
  },
  {
    path: 'frequencia/:mes',
    canActivate: [authGuard],
    loadComponent: () => import('./features/frequencia/frequencia.component').then(m => m.FrequenciaComponent)
  },
  {
    path: 'frequencia-consolidada',
    canActivate: [authGuard],
    loadComponent: () => import('./features/frequencia-consolidada/frequencia-consolidada.component').then(m => m.FrequenciaConsolidadaComponent)
  },
  {
    path: 'ausencias',
    canActivate: [authGuard],
    loadComponent: () => import('./features/ausencias/ausencias.component').then(m => m.AusenciasComponent)
  },
  {
    path: 'ferias',
    canActivate: [authGuard],
    loadComponent: () => import('./features/ferias/ferias.component').then(m => m.FeriasComponent)
  },
  {
    path: 'licenca-premio',
    canActivate: [authGuard],
    loadComponent: () => import('./features/licenca-premio/licenca-premio.component').then(m => m.LicencaPremioComponent)
  },
  {
    path: 'cesta-basica',
    canActivate: [authGuard],
    loadComponent: () => import('./features/cesta-basica/cesta-basica.component').then(m => m.CestaBasicaComponent)
  },
  {
    path: 'configuracoes',
    canActivate: [authGuard, configGuard],
    loadComponent: () => import('./features/configuracoes/configuracoes.component').then(m => m.ConfiguracoesComponent)
  },
  { path: '**', redirectTo: 'login' }
];
