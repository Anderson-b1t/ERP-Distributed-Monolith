import { CommonModule } from '@angular/common';
import { AfterViewInit, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

interface Servicio {
  nombre: string;
  url: string;
  icon: string;
  colorClass?: string;
}

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './header.html',
  styleUrls: ['./header.css'],
})
export class Header implements AfterViewInit {
  ngAfterViewInit() {
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('sidebarToggle');

    toggleBtn?.addEventListener('click', () => {
      sidebar?.classList.toggle('collapsed');
    });
  }

  searchQuery: string = '';
  usuario = {
    nombre: 'Kelly Andrea',
    apellido: 'Lazo Inga',
    cargo: 'DERECHO',
    foto: '/api/personal/photo/930874',
  };

  servicios: Servicio[] = [
    {
      nombre: 'Portal del Estudiante',
      url: 'https://estudiantes.ucontinental.edu.pe/',
      icon: 'fa-university',
      colorClass: 'text-primary',
    },
    {
      nombre: 'Aula Virtual Presencial',
      url: 'https://estudiantesavp.ucontinental.edu.pe',
      icon: 'fa-laptop',
      colorClass: 'text-success',
    },
    {
      nombre: 'Aula Virtual Semipresencial / A distancia',
      url: 'https://aulavirtual.continental.edu.pe/',
      icon: 'fa-laptop',
      colorClass: 'text-success',
    },
    {
      nombre: 'Correo institucional',
      url: 'https://mail.google.com/a/continental.edu.pe',
      icon: 'fa-envelope-o',
      colorClass: 'text-danger',
    },
  ];

  constructor(private router: Router) {}

  logout() {
    this.router.navigate(['/salir']);
  }

  cambiarPerfil() {
    this.router.navigate(['/frontdesk/set-profile']);
  }

  abrirServicio(url: string) {
    window.open(url, '_blank');
  }
  onSearch() {
    console.log('Buscar:', this.searchQuery);
    // Aquí puedes implementar tu lógica de búsqueda
  }

  
}
