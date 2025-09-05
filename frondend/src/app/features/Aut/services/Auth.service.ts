// src/app/features/Aut/services/Auth.service.ts
import { Injectable } from '@angular/core';
import { jwtDecode } from 'jwt-decode';
import { BehaviorSubject } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { LoginRequestDto, LoginResponseDto } from '../Dto/LoguinDto';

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

  private roleSubject = new BehaviorSubject<string | null>(this.getRoleFromToken());
  public role$ = this.roleSubject.asObservable();

  constructor(private http: HttpClient) {}

  // ✅ LOGIN
  login(credentials: LoginRequestDto) {
    return this.http.post<LoginResponseDto>(this.API_URL, credentials);
  }

  // ✅ GUARDAR TOKEN y emitir rol
  setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
    const role = this.getRoleFromToken();
    console.log('✅ Rol seteado:', role);
    this.roleSubject.next(role);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    this.roleSubject.next(null);
  }

  private getRoleFromToken(): string | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const decoded = jwtDecode<JwtPayload>(token);
      return decoded.role || null;
    } catch (e) {
      console.error('❌ Error al decodificar el token', e);
      return null;
    }
  }

  getRole(): string | null {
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
}
