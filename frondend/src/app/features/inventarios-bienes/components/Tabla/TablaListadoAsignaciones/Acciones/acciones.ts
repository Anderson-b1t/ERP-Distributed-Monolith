import { Component, Input, ChangeDetectorRef, inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  FormsModule,
  FormControl,
} from '@angular/forms';
import {
  NgbActiveModal,
  NgbModule,
  NgbPaginationModule,
  NgbTypeaheadModule,
} from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';

import { EmpleadoService } from '@/src/app/features/recursos-humanos/services/registroPersonal.service';
import { SedeService } from '@/src/app/features/infraestructura/services/Sede.service';
import { TipoSedeDto } from '@/src/app/features/infraestructura/Dto/TipoSedeDto';
import { SedeDto } from '@/src/app/features/infraestructura/Dto/SedeDto';
import { AsignarBienDto, UpdateAsignarBienDto } from '../../../../Dto/AsignarBienDto';
import { AlmacenDto } from '@/src/app/features/infraestructura/Dto/Almcacen.Dto';
import { MensajeService } from '@/src/app/core/services/eventos.service';
import { EmpleadosDto } from '@/src/app/features/Aut/Dto/EmpleadosDto';
import { AsignarBienService } from '../../../../services/asignacion.service';
import { RecepcionBienesService } from '../../../../services/RecepcionBienes.service';

@Component({
  selector: 'app-modal-editar-asignacion',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    NgbTypeaheadModule,
    NgbPaginationModule,
  ],
  templateUrl: './Modaleditar.html',
})
export class ModalEditarAsignacionComponent implements OnInit {
  @Input() asignacion!: AsignarBienDto;

  form!: FormGroup;
  empleadosFiltrados: any[] = [];
  textoEmpleadoCtrl = new FormControl('');
  tipos: TipoSedeDto[] = [];
  sedes: SedeDto[] = [];
  almacenes: AlmacenDto[] = [];

  private empleadoService = inject(EmpleadoService);
  private sedeService = inject(SedeService);
  public activeModal = inject(NgbActiveModal);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);
  private mensajeService = inject(MensajeService);
  public serviceRecepcion = inject(RecepcionBienesService);

  ngOnInit(): void {
    this.form = this.fb.group({
      idEmpleado: [this.asignacion.idEmpleado, Validators.required],
      idAlmacen: [this.asignacion.idAlmacen, Validators.required],
      cantidadEntregada: [
        this.asignacion.cantidadEntregada,
        [Validators.required, Validators.min(1)],
      ],
      fechaAsignacion: [
        this.formatToInputDate(this.asignacion.fechaAsignacion),
        Validators.required,
      ],
      fechaDevolucion: [
        this.asignacion.fechaDevolucion
          ? this.formatToInputDate(this.asignacion.fechaDevolucion)
          : '',
      ],
    });

    // Mostrar textoEmpleadoCtrl después de que Angular termine la verificación
    setTimeout(() => {
      this.textoEmpleadoCtrl.setValue(this.asignacion.nombreEmpleado);
    });
    console.log('Datos de la asignación que llegan de la tabla:', this.asignacion);

    // cargar tipos de sede y seleccionar los datos actuales
    this.cargarTipos();

    // texto inicial en búsqueda de empleado
    this.textoEmpleadoCtrl.setValue(this.asignacion.nombreEmpleado);

    // búsqueda dinámica de empleado
    this.textoEmpleadoCtrl.valueChanges.subscribe((valor) => {
      if (valor && valor.length >= 2) this.buscarEmpleado(valor);
      else this.empleadosFiltrados = [];
    });
  }

  // ✅ MÉTODO QUE FALTABA
  private cargarTipos() {
    this.sedeService.getTipos().subscribe({
      next: (data) => {
        this.tipos = data;

        // si ya tenemos almacen asignado, cargar sus sedes automáticamente
        if (this.asignacion.idAlmacen) {
          // ⚠️ si tu backend NO tiene un getTipoPorAlmacen, lo ideal es que el DTO traiga idTipoSede
          // en ese caso usarías directamente this.asignacion.idTipoSede aquí
          this.sedeService.getSedesPorTipo(1 /* aquí el idTipoSede */).subscribe({
            next: (sedes) => {
              this.sedes = sedes;
              this.form.patchValue({ idAlmacen: this.asignacion.idAlmacen });
              this.cdr.detectChanges();
            },
          });
        }

        this.cdr.detectChanges();
      },
      error: (err) => console.error(err),
    });
  }

  onTipoChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    const tipoId = Number(select.value);

    if (!tipoId) {
      this.sedes = [];
      this.form.patchValue({ idAlmacen: null });
      return;
    }

    this.sedeService.getSedesPorTipo(tipoId).subscribe({
      next: (data) => {
        this.sedes = data;
        this.form.patchValue({ idAlmacen: null }); // limpiamos selección anterior
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err),
    });
  }

  private buscarEmpleado(valor: string) {
    this.empleadoService.getEmpleadosAasignarBien().subscribe({
      next: (empleados) => {
        const texto = valor.toLowerCase();
        this.empleadosFiltrados = empleados.filter(
          (e: any) =>
            e.dni.includes(texto) ||
            e.nombres.toLowerCase().includes(texto) ||
            e.apellidos.toLowerCase().includes(texto),
        );
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err),
    });
  }

  seleccionarEmpleado(emp: EmpleadosDto) {
    // 1️⃣ Actualizamos el idEmpleado en el FormGroup
    this.form.patchValue({ idEmpleado: emp.id_Empleado });

    // 2️⃣ Mostramos el nombre en el input de búsqueda
    this.textoEmpleadoCtrl.setValue(`${emp.nombres} ${emp.apellidos} (${emp.dni})`);

    // 3️⃣ Limpiamos la lista de sugerencias
    this.empleadosFiltrados = [];

    this.cdr.detectChanges();

    console.log('Empleado seleccionado:', emp); // Ver empleado seleccionado
    console.log('FormGroup actualizado:', this.form.value); // Ver idEmpleado actualizado
  }

  guardar() {
    if (this.form.invalid) return;

    const dto: UpdateAsignarBienDto = {
      idBienes: this.asignacion.idBienes,
      idEmpleado: this.form.value.idEmpleado, // aquí ya estará actualizado
      idAlmacen: this.form.value.idAlmacen,
      cantidadEntregada: this.form.value.cantidadEntregada,
      fechaAsignacion: this.form.value.fechaAsignacion,
      fechaDevolucion: this.form.value.fechaDevolucion || null,
    };

    console.log('Datos que se van a enviar para actualizar:', dto);
    this.serviceRecepcion.getStockBajo();
    this.mensajeService.exito('Se actualizó con éxito la asignación');
    this.activeModal.close(dto);
  }

  private formatToInputDate(fecha: string): string {
    return new Date(fecha).toISOString().slice(0, 16); // yyyy-MM-ddTHH:mm
  }
}

@Component({
  selector: 'app-modal-eliminar-asignacion',
  standalone: true,
  imports: [CommonModule, NgbModule],
  templateUrl: './ModalEliminar.html',
})
export class ModalEliminarAsignacionComponent {
  @Input() bien!: AsignarBienDto;

  cargando = false;

  private asignarBienService = inject(AsignarBienService);
  public activeModal = inject(NgbActiveModal);
  private mensajeService = inject(MensajeService);
  public serviceRecepcion = inject(RecepcionBienesService);

  cancelar() {
    this.activeModal.dismiss();
  }

  eliminar() {
    if (!this.bien) return;

    this.cargando = true;

    this.asignarBienService.deleteAsignacion(this.bien.idAsignacionBien).subscribe({
      next: () => {
        this.cargando = false;
        this.activeModal.close(true); // enviamos true para indicar que se eliminó
        this.serviceRecepcion.getStockBajo();
        this.mensajeService.exito('se elimino correctamente');
      },
      error: (err) => {
        console.error('Error eliminando la asignación:', err);
        this.cargando = false;
        alert('No se pudo eliminar la asignación.');
      },
    });
  }
}
