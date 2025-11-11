import { ChangeDetectorRef, Component, ElementRef, inject, Input, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { MaquinariaDto } from '../../../Dto/MaquinariaDto';
import { MantenimientoService } from '../../../services/mantenimiento.service';
import { MensajeService } from '../../../services/eventos.service';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { EmpleadosService } from '../../../services/Empleados.service';
import flatpickr from 'flatpickr';
import { EmpleadoDto } from '../../../Dto/EmpleadoDto';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { RegistroMantenimientoDto } from '../../../Dto/MantenimientoDto';
import { take } from 'rxjs';
import { Spanish } from 'flatpickr/dist/l10n/es';
import { CommonModule } from '@angular/common';
import { RepuestoInsumoService } from '../../../services/RepuestoInsumo.service';
import { RepuestoInsumoDto } from '../../../Dto/RepuestoInsumoDto';


@Component({
  selector: 'app-modal-registro-mantenimiento',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './modal-registro-mantenimiento.html',
  styleUrl: './modal-registro-mantenimiento.css'
})
export class ModalRegistroMantenimiento implements OnInit{
@ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
// @ViewChild('fechaInput', { static: true }) fechaInput!: ElementRef<HTMLInputElement>; 
@ViewChildren('fechaInput') fechaInputs!: QueryList<ElementRef<HTMLInputElement>>;

@Input() maquina!: MaquinariaDto;
formularioIntentado = false;

  // 🔹 Lista temporal de repuestos seleccionados
  listaRepSelecionados: {
    id_bien_repuesto: number;
    nombre: string;
    cantidad: number;
  }[] = [];

  // servicios inyectados
  private _servicioRepuestos = inject(RepuestoInsumoService);
  private _servicioempleados = inject(EmpleadosService);
  private _servicioMantenimiento= inject(MantenimientoService);
  private _mensaje = inject(MensajeService);

  // datos
  tiposMantenimiento = ["Preventivo", "Correctivo"] as const;
  empleados: EmpleadoDto[] = [];
  repuestos: RepuestoInsumoDto[] = [];

  fpInstances: flatpickr.Instance[] = [];
  fechaActual: Date = new Date();
  formularioRegMantenimiento: FormGroup;



  constructor(
    private fb: FormBuilder,
    public activeModal: NgbActiveModal,
    private cdr: ChangeDetectorRef
  ) {
    this.formularioRegMantenimiento= this.fb.group({
      maquinaSelec: [{ value: '', disabled: true }],
      tipoSeleccionado: [null, Validators.required],
      empleadoSeleccionado: [null, Validators.required],
      fecha: [null],
      repuestoSeleccionado: [null],
      cantidadSeleccionada: [null],
      observacion: [{ value: null, disabled: true }],//poner un limite de caracteres
      costo: [{ value: '', disabled: true }],
    });
  }

  ngOnInit(): void {
    if (this.maquina?.id_bienes) {//
      this.formularioRegMantenimiento.patchValue({ maquinaSelec: this.maquina.nombre });//maquina?
    }
    this.cargarEmpleados();
    this.cargarRepuestos();
    
  }

  cargarEmpleados(): void {
    this._servicioempleados
      .getSololistadoEmpleados()
      .pipe(take(1)) 
      .subscribe((data) => {
        this.empleados = data;
        this.cdr.detectChanges(); 
      });
  }
  cargarRepuestos(): void {
    this._servicioRepuestos
      .getSololistadoRepuestos()
      .pipe(take(1)) 
      .subscribe((data) => {
        this.repuestos = data;
        this.cdr.detectChanges();
      });
  }
  // --- registro ---
  registrarMantenimientos(): void {
    this.formularioIntentado = true; 

    // 🟡 Si no hay fecha de asignación, usar la actual
    if (!this.formularioRegMantenimiento.value.fecha) {
      this.formularioRegMantenimiento.patchValue({
        fecha: this.formatDDMMYYYY(new Date()),
      });
    }
    // // marcar controles para mostrar errores
    // this.formularioRegMantenimiento.markAllAsTouched();

    // 🧩 Si el formulario es inválido, mostrar advertencia y salir
    if (this.formularioRegMantenimiento.invalid) {
      this.formularioRegMantenimiento.markAllAsTouched();
      this.cdr.detectChanges();
      return;
    }

    // const fechaStr = this.formularioRegMantenimiento.value.fecha;
    // const [dd, mm, yyyy] = fechaStr.split('/').map(Number);
    // const fechaISO = new Date(yyyy, mm - 1, dd).toISOString();
    
        // protección contra fecha mal formada
    const fechaStr = this.formularioRegMantenimiento.value.fecha;
    if (!fechaStr || typeof fechaStr !== 'string' || fechaStr.indexOf('/') === -1) {
      this._mensaje.error('Fecha inválida');
      return;
    }
    const parts = fechaStr.split('/').map(Number);
    if (parts.length !== 3 || parts.some(p => Number.isNaN(p))) {
      this._mensaje.error('Fecha inválida');
      return;
    }
    const [dd, mm, yyyy] = parts;
    const fechaISO = new Date(yyyy, mm - 1, dd).toISOString();

    const request: RegistroMantenimientoDto = {
      id_maquina: this.maquina.id_bienes,
      id_responsable: this.formularioRegMantenimiento.value.empleadoSeleccionado,
      tipo: this.formularioRegMantenimiento.value.tipoSeleccionado,
      fecha: fechaISO,
      descripcion: this.formularioRegMantenimiento.value.observacion?? null,
      costo: 0, // luego puedes calcularlo si aplica

      detalles: this.listaRepSelecionados.map(r => ({
        id_mantenimiento: 0, // lo llena backend
        id_bien_repuesto: r.id_bien_repuesto,
        cantidad: r.cantidad
      }))
    };

    this._servicioMantenimiento.createRegistoMantenimiento(request).subscribe({
      next: () => this.activeModal.close('guardar')
      // error: () => this._mensaje.error('Error al registrar mantenimiento'),
    });
  }
    // 🔹 Eliminar repuesto
  eliminar(id: number): void {
    this.listaRepSelecionados = this.listaRepSelecionados.filter(r => r.id_bien_repuesto !== id);
  }

  // 🔹 Editar repuesto (ejemplo simple: volver a ponerlo en el form)
  editar(item: any): void {
    this.formularioRegMantenimiento.patchValue({
      repuestoSeleccionado: item.id_bien_repuesto,
      cantidadSeleccionada: item.cantidad
    });
    this.eliminar(item.id_bien_repuesto); // lo quitamos para que se vuelva a agregar actualizado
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
            this.formularioRegMantenimiento.patchValue({
              fecha: this.formatDDMMYYYY(this.fechaActual),
            });
            this.cdr.detectChanges();
          }
        },

        onMonthChange: () => this.actualizarInputParcial(fp),
        onYearChange: () => this.actualizarInputParcial(fp),
      });

      this.fpInstances[index] = fp;
    });
  }

  private formatDDMMYYYY(fecha: Date): string {
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(fecha);
  }

  abrirCalendario(index = 0): void {
    if (this.fpInstances[index]) {
      this.fpInstances[index].open();
    }
  }
  toggleOBSERVACION(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
  const obs = this.formularioRegMantenimiento.get('observacion');
  if (checked) {
    obs?.enable();
    obs?.setValue(obs?.value ?? '');
  } else {
    obs?.reset(null);
    obs?.disable();
  }
}

  agregarRepuesto(): void {
    const repuestoId = this.formularioRegMantenimiento.value.repuestoSeleccionado;
    const cantidad = this.formularioRegMantenimiento.value.cantidadSeleccionada;

    if (!repuestoId || !cantidad || cantidad <= 0) {
      this._mensaje.info('Debe seleccionar un repuesto y una cantidad válida.');
      return;
    }

    const repuesto = this.repuestos.find(r => r.idRepuestoInsumo === +repuestoId);
    if (!repuesto) return;

    // Si ya existe en la lista, solo actualizamos cantidad
    const existente = this.listaRepSelecionados.find(r => r.id_bien_repuesto === repuesto.idRepuestoInsumo);
    if (existente) {
      existente.cantidad += cantidad;
    } else {
      this.listaRepSelecionados.push({
        id_bien_repuesto: repuesto.idRepuestoInsumo,
        nombre: repuesto.nombre,
        cantidad
      });
    }

    // Limpiar selección
    this.formularioRegMantenimiento.patchValue({
      repuestoSeleccionado: '',
      cantidadSeleccionada: null
    });
  }

  private actualizarInputParcial(fp: any): void {

    const day = this.fechaActual ? this.fechaActual.getDate() : 1;
    const fechaParcial = new Date(fp.currentYear, fp.currentMonth, day);
    this.fechaActual = fechaParcial;
    this.formularioRegMantenimiento.patchValue({ fecha: this.formatDDMMYYYY(fechaParcial) });
    if (!fp.selectedDates.length) {
      fp.setDate(fechaParcial, false); 
    }

    this.cdr.detectChanges();
  }
}
