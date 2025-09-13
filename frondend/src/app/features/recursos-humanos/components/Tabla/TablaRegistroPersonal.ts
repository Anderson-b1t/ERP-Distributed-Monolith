import { AsyncPipe, CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  NgbDatepickerModule,
  NgbDropdownModule,
  NgbPaginationModule,
} from '@ng-bootstrap/ng-bootstrap';
import { BehaviorSubject } from 'rxjs';
import { EmpleadoService } from '../../services/registroPersonal.service';
import { EmpleadosDto, CreateEmpleadoDto } from '../../Dto/registro-personalDto';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalRegistroEmpleado } from '../Modal/registro/modalRegistro';
import { EditarEmpleado, EliminarEmpleado } from '../Modal/acciones/AmbasAcciones';
@Component({
  selector: 'app-tabla-personal',
  templateUrl: './TablaRegistroPersonal.html',
  styleUrls: ['./TablaRegistroPersonal.css'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    AsyncPipe,
    NgbPaginationModule,
    NgbDropdownModule,
    NgbDatepickerModule,
  ],
})
export class TablaPersonalComponent implements OnInit {
  private _servicioEmpleado = inject(EmpleadoService);

  personal$ = new BehaviorSubject<EmpleadosDto[]>([]);
  personalSeleccionado: EmpleadosDto | null = null;
  personalSeleccionados: EmpleadosDto[] = [];

  searchTerm: string = '';
  fechaInicio?: Date;
  fechaFin?: Date;

  draggingPersona: boolean = false;
  hoverTrashPersona: boolean = false;
  isShaking: boolean = false;
  nuevaImagenUrl: string = '';
  imagenSeleccionada: string | null = null;

  // Paginación
  page = 1;
  pageSize = 10;
  totalPersonal = 0;

  constructor(private modalService: NgbModal) {}

  ngOnInit(): void {
    this.cargarPersonal();
  }

  cargarPersonal() {
    this._servicioEmpleado.getEmpleados().subscribe({
      next: (data) => {
        const filtered = data.filter(
          (p) =>
            p.nombres.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
            p.apellidos.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
            p.dni.includes(this.searchTerm),
        );

        this.totalPersonal = filtered.length;
        const start = (this.page - 1) * this.pageSize;
        const end = start + this.pageSize;

        this.personal$.next(filtered.slice(start, end));
      },
      error: (err) => {
        console.error('Error cargando empleados', err);
      },
    });
  }

  // ✅ Selección múltiple
  isPersonaSeleccionado(empleado: EmpleadosDto) {
    return this.personalSeleccionados.some((p) => p.id_Empleado === empleado.id_Empleado);
  }

  toggleSeleccionPersona(empleado: EmpleadosDto, event: Event) {
    const isSelected = this.isPersonaSeleccionado(empleado);
    if (isSelected) {
      this.personalSeleccionados = this.personalSeleccionados.filter(
        (p) => p.id_Empleado !== empleado.id_Empleado,
      );
    } else {
      this.personalSeleccionados.push(empleado);
    }
    event.stopPropagation();
  }

  isTodosSeleccionados() {
    return this.personalSeleccionados.length === (this.personal$.value?.length || 0);
  }

  toggleSeleccionTodos(event: any) {
    if (event.target.checked) {
      this.personalSeleccionados = [...(this.personal$.value || [])];
    } else {
      this.personalSeleccionados = [];
    }
  }

  // ✅ Eliminar
  eliminarPersona(empleado: EmpleadosDto) {
    if (confirm(`¿Deseas eliminar a ${empleado.nombres} ${empleado.apellidos}?`)) {
      this._servicioEmpleado.deleteEmpleado(empleado.id_Empleado).subscribe({
        next: () => this.cargarPersonal(),
        error: (err) => console.error('Error eliminando empleado', err),
      });
    }
  }

  // ✅ Paginación
  cambiarPageSize(size: number) {
    this.pageSize = size;
    this.page = 1;
    this.cargarPersonal();
  }

  ////// Vista previa imagen
  zoomLevel = 1;
  position = { x: 0, y: 0 };
  isDragging = false;
  dragStart = { x: 0, y: 0 };

  abrirPreview(url: string) {
    this.imagenSeleccionada = url;
    this.nuevaImagenUrl = '';
    this.zoomLevel = 1;
    this.position = { x: 0, y: 0 };
  }

  cerrarPreview() {
    this.imagenSeleccionada = null;
    this.nuevaImagenUrl = '';
    this.zoomLevel = 1;
    this.position = { x: 0, y: 0 };
  }

  onMouseDown(event: MouseEvent) {
    if (this.zoomLevel <= 1) return;
    this.isDragging = true;
    this.dragStart = { x: event.clientX - this.position.x, y: event.clientY - this.position.y };
  }

  onMouseMove(event: MouseEvent) {
    if (!this.isDragging) return;
    this.position.x = event.clientX - this.dragStart.x;
    this.position.y = event.clientY - this.dragStart.y;
  }

  onMouseUp() {
    this.isDragging = false;
  }

  onWheelPreview(event: WheelEvent) {
    event.preventDefault();
    const delta = event.deltaY > 0 ? -0.1 : 0.1;
    let newZoom = this.zoomLevel + delta;
    newZoom = Math.min(Math.max(newZoom, 1), 5);
    this.zoomLevel = newZoom;
  }

  cargarImagenDesdeURL() {
    if (!this.nuevaImagenUrl) return;
    this.imagenSeleccionada = this.nuevaImagenUrl;
    this.zoomLevel = 1;
    this.position = { x: 0, y: 0 };
  }

  // ✅ Drag & drop
  onDragStartPersona(empleado: EmpleadosDto, event: DragEvent) {
    this.draggingPersona = true;
    event.dataTransfer?.setData('text/plain', empleado.id_Empleado.toString());
  }

  onDragEndPersona() {
    this.draggingPersona = false;
  }

  onDragOverTrashPersona(event: DragEvent) {
    event.preventDefault();
    this.hoverTrashPersona = true;
  }

  // ✅ Acciones
  seleccionarPersona(persona: EmpleadosDto) {
    this.personalSeleccionado = persona;
  }

  abrirModalRegistro() {
    const modalRef = this.modalService.open(ModalRegistroEmpleado, {
      size: 'lg',
      backdrop: 'static',
    });

    modalRef.result.then(
      (result) => {
        if (result === true) {
          // ✅ Recargar tabla de empleados
          this.cargarPersonal();
        }
      },
      () => {}, // cuando se cierra sin guardar
    );
  }

  abrirEditar(empleado: EmpleadosDto) {
    const modalRef = this.modalService.open(EditarEmpleado, { size: 'lg' });
    modalRef.componentInstance.empleado = empleado;

    modalRef.result.then(
      (res) => {
        console.log('Empleado actualizado', res);
        this.cargarPersonal(); // refresca lista después de editar
      },
      (dismiss) => {},
    );
  }

  // Abrir modal de eliminación
  abrirEliminar(idEmpleado: number) {
    const modalRef = this.modalService.open(EliminarEmpleado);
    modalRef.componentInstance.empleado = { id_Empleado: idEmpleado } as EmpleadosDto;

    modalRef.result.then(
      (idEliminado) => {
        if (idEliminado) {
          console.log('Empleado eliminado con ID:', idEliminado);
          this.cargarPersonal(); // refresca lista después de eliminar
        }
      },
      (reason) => {
        console.log('Modal cerrado sin eliminar');
      },
    );
  }

  onDropTrashPersona(event: DragEvent) {
    event.preventDefault();
    const id = event.dataTransfer?.getData('text/plain');
    if (id) {
      this.abrirEliminar(+id);
    }
    this.hoverTrashPersona = false;
  }
}
