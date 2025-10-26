import { ChangeDetectorRef, Component, ElementRef, inject, Input, OnInit, QueryList, ViewChild, ViewChildren, ViewEncapsulation } from "@angular/core";
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { MensajeService } from "../../../services/eventos.service";

import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";
import flatpickr from "flatpickr";
import { Spanish } from "flatpickr/dist/l10n/es";
import { AsignacionMaquinaService } from "../../../services/AsignacionMaquina.service";
import { AsignarMaquinaDto } from "../../../Dto/AsignacionMaquinaDto";
import { EmpleadosService } from "../../../services/Empleados.service";
import { MaquinariaDto } from "../../../Dto/MaquinariaDto";
import { AlmacenService } from "../../../services/Almacen.service";
import { take } from "rxjs";
import { EmpleadoDto } from "../../../Dto/EmpleadoDto";
import { AlmacenDto } from "../../../Dto/AlmacenDto";

@Component({
  selector: 'app-modal-asignar-maquinaria',
  imports: [ReactiveFormsModule],
  templateUrl: './modal-asignar-maquinaria.html',
  styleUrl: './modal-asignar-maquinaria.css',
  encapsulation: ViewEncapsulation.None,
})
export class ModalAsignarMaquina implements OnInit{

@ViewChild('fileInput') fileInput!: any;
@ViewChild('fechaInput', { static: true }) fechaInput!: ElementRef;
@ViewChildren('fechaInput') fechaInputs!: QueryList<ElementRef>;
@Input() maquina!: MaquinariaDto;
fpInstance: any;

empleados: EmpleadoDto[] = [];
almacenes: AlmacenDto[] = [];

private _servicioAlmacen= inject(AlmacenService);
private _servicioAsignacion = inject(AsignacionMaquinaService);
private _servicioEmpleado = inject(EmpleadosService);
private _mensaje = inject(MensajeService);
private cdr = inject(ChangeDetectorRef);

fpInstances: flatpickr.Instance[] = [];
formulario: FormGroup;
fechaActual: Date = new Date();

constructor(private fb: FormBuilder,
  public activeModal: NgbActiveModal){

      // ✅ Inicialización básica (sin this.maquina aún)
  this.formulario = this.fb.group({
    maquina: [{ value: '', disabled: true }],
    empleadoSeleccionado: ['', Validators.required],
    almacenSeleccionado: ['', Validators.required],
  cantidad: [null, [Validators.required, Validators.min(1)]],
      fecha_asignacion: ['', Validators.required],  // ✅ corregido
    fecha_devolucion: [null],
    observacion: [{ value: null, disabled: true }],
  });


}


ngOnInit(): void {

    if (this.maquina.id_bienes) {
    this.formulario.patchValue({ maquina: this.maquina.nombre });
    }
    this.cargarEmpleados();
    this.cargarAlmacenes();
    
}

  private cargarEmpleados(): void {
    this._servicioEmpleado
      .getSololistadoEmpleados()
      .pipe(take(1)) // toma solo la primera respuesta y se cierra el stream
      .subscribe((data) => {
        this.empleados = data;
        this.cdr.detectChanges(); // fuerza actualización del select
      });
  }

   private cargarAlmacenes(): void {
    this._servicioAlmacen
      .getListadoAlmacen()
      .pipe(take(1)) // toma solo la primera respuesta y se cierra el stream
      .subscribe((data) => {
        this.almacenes = data;
        this.cdr.detectChanges(); // fuerza actualización del select
      });
  }

////FECHAS////
  private convertirFechaISO(fechaStr: string): string {
    const [dd, mm, yyyy] = fechaStr.split('/').map(Number);
    return new Date(yyyy, mm - 1, dd).toISOString();
  }

    abrirCalendario(index = 0): void {
        if (this.fpInstances[index]) {
            this.fpInstances[index].open();
            }
    }

  /** Convierte Date a dd/mm/yyyy */
    private formatDDMMYYYY(fecha: Date): string {
        const dd = String(fecha.getDate()).padStart(2, '0');
        const mm = String(fecha.getMonth() + 1).padStart(2, '0');
        const yyyy = fecha.getFullYear();
        return `${dd}/${mm}/${yyyy}`;
    }

private actualizarInputParcial(fp: any, index: number): void {
  const day = this.fechaActual ? this.fechaActual.getDate() : 1;
  const fechaParcial = new Date(fp.currentYear, fp.currentMonth, day);
  this.fechaActual = fechaParcial;

  // ✅ Selecciona el campo correcto según el índice
  const field = index === 0 ? 'fecha_asignacion' : 'fecha_devolucion';

  this.formulario.patchValue({
    [field]: this.formatDDMMYYYY(fechaParcial),
  });

  if (!fp.selectedDates.length) fp.setDate(fechaParcial, false);
  this.cdr.detectChanges();
}

ngAfterViewInit(): void {
  this.fechaInputs.forEach((input, index) => {
    const fp = flatpickr(input.nativeElement, {
      allowInput: true,
      static: true,
      dateFormat: 'd/m/Y',
      locale: Spanish,
      defaultDate: this.fechaActual,
      onChange: (selectedDates: Date[]) => {
        if (selectedDates.length > 0) {
          this.fechaActual = selectedDates[0];

          const field = index === 0 ? 'fecha_asignacion' : 'fecha_devolucion';
          this.formulario.patchValue({
            [field]: this.formatDDMMYYYY(this.fechaActual),
          });

          this.cdr.detectChanges();
        }
      },
      // ✅ ahora pasamos el índice para distinguir las fechas
      onMonthChange: () => this.actualizarInputParcial(fp, index),
      onYearChange: () => this.actualizarInputParcial(fp, index),
    });

    this.fpInstances[index] = fp;
  });
}

////METODOS////
    registrarAsignacionMaquina():void{
          // if (this.formulario.invalid) return;
        
                // const fechaStr = this.formulario.value.fecha;
                // const [dd, mm, yyyy] = fechaStr.split('/').map(Number);
                // const fechaISO = new Date(yyyy, mm - 1, dd).toISOString();
          if (this.formulario.invalid) return;

          const { empleadoSeleccionado, almacenSeleccionado, cantidad, fecha_asignacion, fecha_devolucion, observacion } = this.formulario.value;

          // Convertir fechas a ISO
          const fechaAsigISO = this.convertirFechaISO(fecha_asignacion);
          const fechaDevISO = fecha_devolucion ? this.convertirFechaISO(fecha_devolucion) : null;

          const request: AsignarMaquinaDto = {
            id_bienes: this.maquina.id_bienes,
            id_empleado: +empleadoSeleccionado,
            id_almacen: +almacenSeleccionado,
            cantidad_entregada: +cantidad,
            fecha_asignacion: fechaAsigISO,
            fecha_devolucion: fechaDevISO,
            observacion: observacion || null
          };
      
          this._servicioAsignacion.createRegistoAsignacionMaquina(request).subscribe({
            next: () => this.activeModal.close('guardar'),
          });



    }

       
  
  toggleObservacion(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    const observacionControl = this.formulario.get('observacion');

    if (checked) {
      observacionControl?.enable();
      if (!observacionControl?.value) observacionControl?.setValue('');
    } else {
      observacionControl?.setValue(null);
      observacionControl?.disable();
    }
  }
  }

