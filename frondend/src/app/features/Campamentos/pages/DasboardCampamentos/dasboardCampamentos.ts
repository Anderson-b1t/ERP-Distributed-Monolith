import { Component, inject, OnInit } from '@angular/core';
import { SedeService } from '../../../infraestructura/services/Sede.service';
import { AlmacenService } from '../../../infraestructura/services/Almacen.service';
import { AlmacenDto } from '../../../infraestructura/Dto/Almcacen.Dto';
import { SedeDto } from '../../../infraestructura/Dto/SedeDto';
import { AuthService } from '@/src/app/features/Aut/services/Auth.service'; // 👈 importar servicio de auth

@Component({
  selector: 'app-dasboard-Campamentos',
  standalone: true,
  templateUrl: './dasboardCampamentos.html',
  styleUrls: ['./dasboardCampamentos.css'],
})
export class DashboardAreaBienes implements OnInit {
  private sedes = inject(SedeService);
  private almacen = inject(AlmacenService);
  private auth = inject(AuthService); // 👈 inyectamos AuthService

  almacenes: AlmacenDto[] = [];
  sedeSeleccionada?: SedeDto;
  idAlmacenUsuario: number | null = null; // 👈 guardamos el id del usuario logueado

  // Datos de ejemplo
  bienesTotales = 120;
  bienesConsumidos = 45;
  bienesDisponibles = 75;
  maquinariaTotal = 50;
  maquinariaOperativa = 35;
  maquinariaInactiva = 15;

  ngOnInit(): void {
    // 🔹 Recuperar el idAlmacen desde el AuthService
    this.idAlmacenUsuario = this.auth.getIdAlmacen();
    console.log('Id Almacén del usuario logueado:', this.idAlmacenUsuario);

    // 🔹 Si quieres cargar directamente la sede de su almacén
    if (this.idAlmacenUsuario) {
      this.cargarSedeDeAlmacen(this.idAlmacenUsuario);
    }

    // 🔹 Si además quieres cargar todos los almacenes disponibles
    this.cargarAlmacenes();
  }

  cargarAlmacenes() {
    this.almacen.getAll().subscribe({
      next: (data) => {
        this.almacenes = data;
        console.log(' Almacenes:', data);
      },
      error: (err) => console.error(' Error al cargar almacenes', err),
    });
  }

  cargarSedeDeAlmacen(idAlmacen: number) {
    this.sedes.getSedePorAlmacen(idAlmacen).subscribe({
      next: (sede) => {
        this.sedeSeleccionada = sede;
        console.log(' Sede del almacén:', sede);
      },
      error: (err) => console.error(' Error al cargar sede', err),
    });
  }

  // Calculamos porcentaje para gráficos simples
  get bienesConsumidosPercent() {
    return Math.round((this.bienesConsumidos / this.bienesTotales) * 100);
  }

  get bienesDisponiblesPercent() {
    return Math.round((this.bienesDisponibles / this.bienesTotales) * 100);
  }

  get maquinariaOperativaPercent() {
    return Math.round((this.maquinariaOperativa / this.maquinariaTotal) * 100);
  }

  get maquinariaInactivaPercent() {
    return Math.round((this.maquinariaInactiva / this.maquinariaTotal) * 100);
  }
}
