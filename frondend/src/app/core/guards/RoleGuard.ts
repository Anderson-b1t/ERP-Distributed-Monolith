import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from '@/src/app/features/Aut/services/Auth.service';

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

    let role = this.auth.getRole();
    if (!role) {
      this.router.navigate(['/Aut']);
      return false;
    }

    // 🔹 Normalizamos para comparar sin problemas de mayúsculas
    role = role.toLowerCase();

    if (allowedRoles && allowedRoles.length > 0) {
      const allowed = allowedRoles.map(r => r.toLowerCase());
      if (!allowed.includes(role)) {
        this.router.navigate(['/Aut']);
        return false;
      }
    }

    return true;
  }
}
