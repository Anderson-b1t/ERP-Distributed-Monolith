// src/app/core/guards/RoleGuard.ts

import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from 'src/app/features/Aut/services/Auth.service';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const allowedRoles = route.data['roles'] as string[] | undefined;

    const token = this.auth.getToken();
    if (!token || this.auth.isTokenExpired(token)) {
      this.router.navigate(['/Aut']);
      return false;
    }

    const role = this.auth.getRole();
    if (!role) {
      this.router.navigate(['/Aut']);
      return false;
    }

    //  Si la ruta tiene restricciones, validar que el rol esté permitido
    if (allowedRoles && Array.isArray(allowedRoles) && allowedRoles.length > 0) {
      if (!allowedRoles.includes(role)) {
        this.router.navigate(['/Aut']);
        return false;
      }
    }

    //  Si no hay restricción, permitir el acceso
    return true;
  }
}
