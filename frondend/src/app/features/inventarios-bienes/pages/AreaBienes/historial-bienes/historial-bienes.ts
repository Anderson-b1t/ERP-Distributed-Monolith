import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { HistorialBienService } from 'src/app/features/inventarios-bienes/services/historialBien.service';
import { HistorialBienDto } from 'src/app/features/inventarios-bienes/Dto/HistorialBienDto';
import { OperacionTraducidaPipe } from './operacion-traducida.pipe';

@Component({
  selector: 'app-historial-bienes',
  standalone: true,
  imports: [CommonModule, FormsModule, NgbPaginationModule,OperacionTraducidaPipe],
  templateUrl: './historial-bienes.html',
  styleUrls: ['./historial-bienes.css'],
})
export class HistorialBienes implements OnInit {
  serviceHistorial = inject(HistorialBienService);

  historial: HistorialBienDto[] = [];
  total: number = 0;
  loading = false;

  historial$ = this.serviceHistorial.historial$;
  total$ = this.serviceHistorial.total$;
  historialSeleccionado: HistorialBienDto | null = null;

  // 🔹 Filtros locales (se ligan al template con ngModel)
  filtroOperacion: string = '';
  fechaInicio: string = '';
  fechaFin: string = '';
  searchTerm: string = '';

  ngOnInit(): void {
    this.cargarDatos();

    // suscripciones para mostrar cambios
    this.historial$.subscribe((data) => (this.historial = data));
    this.total$.subscribe((t) => (this.total = t));
    this.serviceHistorial.loading$.subscribe((l) => (this.loading = l));
  }

  // 🔹 Cargar datos pasando filtros
  cargarDatos() {
    this.serviceHistorial.searchTerm = this.searchTerm;
    this.serviceHistorial.filtroOperacion = this.filtroOperacion;
    this.serviceHistorial.fechaInicio = this.fechaInicio;
    this.serviceHistorial.fechaFin = this.fechaFin;
    this.serviceHistorial.getHistorialPaginado().subscribe();
  }

  buscar() {
    this.serviceHistorial.page = 1;
    this.cargarDatos();
  }

  onSearchChange() {
    this.serviceHistorial.page = 1;
    this.cargarDatos();
  }

  onFilterChange() {
    this.serviceHistorial.page = 1;
    this.cargarDatos();
  }

  onPageChange(page: number) {
    this.serviceHistorial.page = page;
    this.cargarDatos();
  }

  onPageSizeChange(size: number) {
    this.serviceHistorial.pageSize = size;
    this.serviceHistorial.page = 1;
    this.cargarDatos();
  }

  seleccionarHistorial(historial: HistorialBienDto) {
    this.historialSeleccionado = historial;
  }

  trackByHistorial(index: number, item: HistorialBienDto): number {
    return item.idHistorial;
  }
}
