import { Injectable } from '@angular/core';
import { jwtDecode } from 'jwt-decode';
import { BehaviorSubject, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { LoginRequestDto, LoginResponseDto } from 'src/app/features/Aut/Dto/LoguinDto';
import { UsuariosDto } from '../Dto/UsuariosDto';
import { Router } from '@angular/router';

interface JwtPayload {
  role: string;
  exp: number;
  [key: string]: any;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly TOKEN_KEY = 'token';
  private readonly API_URL = `${environment.apiURL}auth/login`;
  private readonly url = `${environment.apiURL}Usuarios`;
  private almacenIdKey = 'idAlmacen';

  private roleSubject = new BehaviorSubject<string>(''); // Inicial vacío
  public role$ = this.roleSubject.asObservable();

  private usuarioSubject = new BehaviorSubject<UsuariosDto | null>(null);
  usuario$ = this.usuarioSubject.asObservable();

  usuarios$ = this.usuarioSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router,
  ) {
    const token = this.getToken();
    if (token && !this.isTokenExpired(token)) {
      const role = this.getRoleFromToken();
      this.roleSubject.next(role);
      this.cargarUsuario();
    }
  }

 setAuthData(auth: any) {
    if (auth.idAlmacen) {
      localStorage.setItem(this.almacenIdKey, auth.idAlmacen.toString());
    }
    if (auth.token) {
      this.setToken(auth.token);
    }
  }
  getIdAlmacen(): number | null {
    const id = localStorage.getItem(this.almacenIdKey);
    return id ? Number(id) : null;
  }


  ///////////

setAuthDatato(auth: any) {
  // Guardar idAlmacen aunque sea null
  localStorage.setItem(this.almacenIdKey, auth.idAlmacen !== null ? auth.idAlmacen.toString() : '');
  if (auth.token) {
    this.setToken(auth.token);
  }
}

getIdAlmacenTo(): number | null {
  const id = localStorage.getItem(this.almacenIdKey);
  if (!id) return null; // si está vacío, devolver null
  return Number(id);
}




  //////

  getUsuarioActual(): UsuariosDto | null {
    return this.usuarioSubject.value;
  }

  cargarUsuario() {
    this.http.get<UsuariosDto>(`${environment.apiURL}usuarios/me`).subscribe({
      next: (user) => this.usuarioSubject.next(user),
      error: (err) => {
        console.error('Error cargando usuario:', err);
        this.usuarioSubject.next(null);
      },
    });
  }

  // se puede usar tras actualizar perfil
  actualizarUsuario(data: UsuariosDto) {
    this.usuarioSubject.next(data);
  }
  
  login(credentials: LoginRequestDto) {
    return this.http.post<LoginResponseDto>(this.API_URL, credentials).pipe(
      tap((res) => {
        // 🔹 Guardar token y rol
        this.setToken(res.token);

        // 🔹 Guardar idAlmacen
        if (res.idAlmacen) {
          this.setAuthData(res);
         
        }
         this.setAuthDatato(res);

        // 🔹 Opcional: cargar datos de usuario
        this.cargarUsuario();
      })
    );
  }

  setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
    const role = this.getRoleFromToken();
    this.roleSubject.next(role);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    this.roleSubject.next('');
    this.usuarioSubject.next(null);

    this.router.navigate(['/Aut']);
  }

  private getRoleFromToken(): string {
    const token = this.getToken();
    if (!token) return '';
    try {
      const decoded = jwtDecode<JwtPayload>(token);
      return decoded.role || '';
    } catch {
      return '';
    }
  }
  getRole(): string {
    return this.getRoleFromToken();
  }
  isTokenExpired(token: string): boolean {
    try {
      const decoded = jwtDecode<JwtPayload>(token);
      return Math.floor(Date.now() / 1000) >= decoded.exp;
    } catch {
      return true;
    }
  }

  private getIdFromToken(): number | null {
    const token = this.getToken();
    if (!token) return null;
    try {
      const decoded = jwtDecode<{ nameid: string }>(token);
      return decoded.nameid ? parseInt(decoded.nameid, 10) : null;
    } catch {
      return null;
    }
  }

  // Método público
  public getUserId(): number | null {
    return this.getIdFromToken();
  }
}
