import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import {LoginResponseDto} from '../Dto/LoguinDto'
import {LoginRequestDto} from '../Dto/LoguinDto'

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private endpoint: string = environment.apiURL;  
  private Urlbase: string = `${this.endpoint}auth/login`; 

  constructor(private http: HttpClient) { }

  // 🔹 Login
  login(credentials: LoginRequestDto): Observable<LoginResponseDto> {
    return this.http.post<LoginResponseDto>(this.Urlbase, credentials);
  }

  // 🔹 Guardar token en localStorage
  setToken(token: string): void {
    localStorage.setItem('token', token);
  }

  // 🔹 Obtener token
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  // 🔹 Eliminar token (logout)
  logout(): void {
    localStorage.removeItem('token');
  }

 // src/app/features/Aut/services/auth.service.ts
decodeJwt(token: string): any | null {
  try {
    const payload = token.split('.')[1];
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

getRole(): string | null {
  const token = this.getToken();
  if (!token) return null;
  const payload = this.decodeJwt(token);
  if (!payload) return null;
  // Tu backend usa "role"; dejamos fallback por si acaso
  return payload['role'] || payload['rol'] || null;
}

isTokenExpired(token: string): boolean {
  const payload = this.decodeJwt(token);
  if (!payload || !payload.exp) return true;
  const nowInSeconds = Math.floor(Date.now() / 1000);
  return nowInSeconds >= payload.exp;
}


}
