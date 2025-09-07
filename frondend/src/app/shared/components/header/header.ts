import { PerfilUsuario } from '@/src/app/features/Aut/pages/perfil-usuario/perfil-usuario';
import { AuthService } from '@/src/app/features/Aut/services/Auth.service';
import { UsuarioCompleto } from '@/src/app/features/Aut/services/perfilUsuario.service';
import { CommonModule } from '@angular/common';
import { AfterViewInit, ChangeDetectorRef, Component, OnChanges, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { Observable } from 'rxjs';

interface Servicio {
  nombre: string;
  url: string;
  icon: string;
  colorClass?: string;
}

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, FormsModule, PerfilUsuario],
  templateUrl: './header.html',
  styleUrls: ['./header.css'],
})
export class Header implements OnInit {
  constructor(
    private router: Router,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('sidebarToggle');

    toggleBtn?.addEventListener('click', () => {
      sidebar?.classList.toggle('collapsed');
    });

     this.authService.usuarios$.subscribe(() => {
    this.cdr.detectChanges();
  });
  }

  get usuario$() {
    return this.authService.usuarios$;
  }

  abrirServicio(url: string) {
    window.open(url, '_blank');
  }
  onSearch() {
    console.log('Buscar:');
    // Aquí puedes implementar tu lógica de búsqueda
  }
}
