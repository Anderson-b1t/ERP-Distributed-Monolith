import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbDatepickerModule, NgbModal, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { HistorialBienService } from 'src/app/features/inventarios-bienes/services/historialBien.service';
import { HistorialBienDto } from 'src/app/features/inventarios-bienes/Dto/HistorialBienDto';
import { OperacionTraducidaPipe } from './operacion-traducida.pipe';
import { DetalleModal } from "./detalleModal";

@Component({
  selector: 'app-historial-bienes',
  standalone: true,
  imports: [CommonModule, FormsModule, NgbPaginationModule, OperacionTraducidaPipe, NgbDatepickerModule, ReactiveFormsModule],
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

  fechaInicio: any;
  fechaFin: any;

  constructor(private modalService: NgbModal) {}

  ngOnInit(): void {
    this.cargarDatos();

    // suscripciones
    this.historial$.subscribe((data) => (this.historial = data));
    this.total$.subscribe((t) => (this.total = t));
    this.serviceHistorial.loading$.subscribe((l) => (this.loading = l));

    
  }
  

  // 🔹 Cargar datos
  cargarDatos() {
    this.serviceHistorial.getHistorialPaginado().subscribe();
  }


  /////primero para buscar en español normalizamos antes de enviar 
  

  buscar() {
    this.serviceHistorial.page = 1;
    this.cargarDatos();
  }

searchTermUsuario: string = ''; // valor que el usuario escribe en español


onSearchChange() {
  let termino = this.searchTermUsuario || '';

  const traducido = this.traducirOperacion(termino);

  // ✅ guardamos en el servicio lo traducido
  this.serviceHistorial.searchTerm = traducido;

  // console.log para debug
  console.log('Usuario escribió:', termino);
  console.log('Se envía traducido al back:', traducido);

  this.serviceHistorial.page = 1;
  this.cargarDatos();
}


private traducirOperacion(valor: string): string {
  const map: Record<string, string> = {
    'ingreso': 'INSERT',
    'modificación': 'UPDATE',
    'eliminación': 'DELETE',
    'actualización de stock': 'UPDATE_STOCK'
  };

  valor = valor.toLowerCase().trim();
  return map[valor] ?? valor; // si no está en el mapa, lo deja igual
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

//////configuracion fechas 

   onDateRangeChange() {
    console.log('Fechas:', this.fechaInicio, this.fechaFin);
  }


onFilterChange() {
  this.serviceHistorial.fechaInicio = this.formatDate(this.fechaInicio);
  this.serviceHistorial.fechaFin = this.formatDate(this.fechaFin);

  this.serviceHistorial.page = 1;
  this.cargarDatos();
}

formatDate(date: any): string {
  if (!date) return '';
  if (typeof date === 'string') return date;

  const y = date.year;
  const m = String(date.month).padStart(2, '0');
  const d = String(date.day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

abrirModal(historial: HistorialBienDto, tipo: 'anterior' | 'nuevo') {
  const modalRef = this.modalService.open(DetalleModal, {
    size: 'lg',
    centered: true
  });

  modalRef.componentInstance.historialSeleccionado = historial;
  modalRef.componentInstance.tipoDetalle = tipo; // 👈 le paso si es anterior o nuevo
}





}
