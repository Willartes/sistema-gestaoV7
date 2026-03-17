import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, tap, throwError, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  login: string;
  senha: string;
  perfil: 'Administrador' | 'Gestor' | 'Operador' | 'Visualizador';
  setor: string;
  ativo: boolean;
  criadoEm: string;
  ultimoAcesso?: string;
  avatar?: string;
}

export interface LoginPayload {
  login: string;
  senha: string;
}

export interface SessionUser {
  id: number;
  nome: string;
  email: string;
  login: string;
  perfil: 'Administrador' | 'Gestor' | 'Operador' | 'Visualizador';
  setor: string;
  avatar?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private base = 'http://localhost:3000';
  private SESSION_KEY = 'rh_session';

  currentUser = signal<SessionUser | null>(this.loadSession());

  constructor(private http: HttpClient, private router: Router) {}

  private loadSession(): SessionUser | null {
    try {
      const raw = localStorage.getItem(this.SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  login(payload: LoginPayload): Observable<SessionUser> {
    return this.http.get<Usuario[]>(`${this.base}/usuarios`).pipe(
      map(users => {
        const user = users.find(
          u => (u.login === payload.login || u.email === payload.login)
            && u.senha === payload.senha
            && u.ativo
        );
        if (!user) throw new Error('Credenciais inválidas ou usuário inativo.');
        return user;
      }),
      tap(user => {
        const session: SessionUser = {
          id: user.id, nome: user.nome, email: user.email,
          login: user.login, perfil: user.perfil, setor: user.setor, avatar: user.avatar
        };
        localStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
        this.currentUser.set(session);
        // Atualiza último acesso
        this.http.patch(`${this.base}/usuarios/${user.id}`, {
          ultimoAcesso: new Date().toISOString()
        }).subscribe();
      }),
      map(user => ({
        id: user.id, nome: user.nome, email: user.email,
        login: user.login, perfil: user.perfil, setor: user.setor, avatar: user.avatar
      }))
    );
  }

  logout() {
    localStorage.removeItem(this.SESSION_KEY);
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return this.currentUser() !== null;
  }

  isAdmin(): boolean {
    return this.currentUser()?.perfil === 'Administrador';
  }

  /**
   * Hierarquia de permissões:
   *   Administrador → pode tudo
   *   Gestor        → pode criar/editar/excluir; não gerencia usuários
   *   Operador      → pode criar e editar; não pode excluir
   *   Visualizador  → somente leitura — NENHUMA escrita permitida
   */
  get perfil(): string {
    return this.currentUser()?.perfil || '';
  }

  /** Pode criar e editar registros (todos exceto Visualizador) */
  canWrite(): boolean {
    const p = this.perfil;
    return p === 'Administrador' || p === 'Gestor' || p === 'Operador';
  }

  /** Pode excluir registros (Administrador e Gestor) */
  canDelete(): boolean {
    const p = this.perfil;
    return p === 'Administrador' || p === 'Gestor';
  }

  /** Pode aprovar/reprovar ausências (Administrador e Gestor) */
  canApprove(): boolean {
    const p = this.perfil;
    return p === 'Administrador' || p === 'Gestor';
  }

  /** Pode acessar e salvar configurações do sistema (somente Administrador) */
  canConfigure(): boolean {
    return this.perfil === 'Administrador';
  }

  // Gestão de usuários (somente admin)
  getUsuarios(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(`${this.base}/usuarios`);
  }
  getUsuario(id: number): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.base}/usuarios/${id}`);
  }
  createUsuario(data: Omit<Usuario, 'id'>): Observable<Usuario> {
    return this.http.post<Usuario>(`${this.base}/usuarios`, data);
  }
  updateUsuario(id: number, data: Partial<Usuario>): Observable<Usuario> {
    return this.http.patch<Usuario>(`${this.base}/usuarios/${id}`, data);
  }
  deleteUsuario(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/usuarios/${id}`);
  }
  toggleAtivo(user: Usuario): Observable<Usuario> {
    return this.http.patch<Usuario>(`${this.base}/usuarios/${user.id}`, { ativo: !user.ativo });
  }
}
