import { PerfilUsuario } from '@/src/app/features/Aut/pages/perfil-usuario/perfil-usuario';
import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, OnChanges, OnInit } from '@angular/core';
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
  constructor(private router: Router) {}

  ngOnInit() {
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('sidebarToggle');

    toggleBtn?.addEventListener('click', () => {
      sidebar?.classList.toggle('collapsed');
    });

    // 🔹 Suscribirse al usuario cargado
  }

  abrirServicio(url: string) {
    window.open(url, '_blank');
  }
  onSearch() {
    console.log('Buscar:');
    // Aquí puedes implementar tu lógica de búsqueda
  }
}
