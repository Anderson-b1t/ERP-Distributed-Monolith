import { Injectable } from '@angular/core';
import { jwtDecode } from 'jwt-decode';
import { BehaviorSubject } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { LoginRequestDto, LoginResponseDto } from 'src/app/features/Aut/Dto/LoguinDto';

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

  private roleSubject = new BehaviorSubject<string>(''); // Inicial vacío
  public role$ = this.roleSubject.asObservable();

  constructor(private http: HttpClient) {
    const token = this.getToken();
    if (token && !this.isTokenExpired(token)) {
      const role = this.formatRole(this.getRoleFromToken());
      this.roleSubject.next(role);
      console.log('Rol inicial desde token:', role);
    }
  }

  
  login(credentials: LoginRequestDto) {
    return this.http.post<LoginResponseDto>(this.API_URL, credentials);
  }

  setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
    const role = this.formatRole(this.getRoleFromToken());
    this.roleSubject.next(role);
    console.log('Rol tras login:', role);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    this.roleSubject.next('');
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
    return this.formatRole(this.getRoleFromToken());
  }

  isTokenExpired(token: string): boolean {
    try {
      const decoded = jwtDecode<JwtPayload>(token);
      return Math.floor(Date.now() / 1000) >= decoded.exp;
    } catch {
      return true;
    }
  }

  private formatRole(role: string): string {
    return role ? role.charAt(0).toUpperCase() + role.slice(1).toLowerCase() : '';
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
