
import { AuthService } from 'src/app/features/Aut/services/Auth.service';
import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';


@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const allowedRoles = route.data['roles'] as string[] | undefined;

    const token = this.auth.getToken();
    if (!token || this.auth.isTokenExpired(token)) {
      this.router.navigate(['/Aut']); // tu página de login
      return false;
    }

    const role = this.auth.getRole(); // decodifica del token
    if (!role) {
      this.router.navigate(['/Aut']);
      return false;
    }

    //  Administrador tiene acceso total
    if (role === 'Administrador') return true;

    // Si la ruta no define roles, se bloquea por seguridad
    if (!allowedRoles || !Array.isArray(allowedRoles) || allowedRoles.length === 0) {
      this.router.navigate(['/dashboard']);
      return false;
    }

    //  Permitir si el rol está autorizado
    if (allowedRoles.includes(role)) return true;

    //  Rol no permitido
    this.router.navigate(['/dashboard']);
    return false;
  }
}
