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
@ViewChild('fechaInput', { static: true }) fechaInput!: ElementRef<HTMLInputElement>; 
@ViewChildren('fechaInput') fechaInputs!: QueryList<ElementRef<HTMLInputElement>>;
@Input() maquina!: MaquinariaDto;

  // 🔹 Lista temporal de repuestos seleccionados
  listaRepSelecionados: {
    id_bien_repuesto: number;
    nombre: string;
    cantidad: number;
  }[] = [];


  private _servicioRepuestos = inject(RepuestoInsumoService);
  private _servicioempleados = inject(EmpleadosService);
  private _servicioMantenimiento= inject(MantenimientoService);
  private _mensaje = inject(MensajeService);

  tiposMantenimiento = ["Preventivo", "Correctivo"] as const;



  fpInstances: flatpickr.Instance[] = [];
  formularioRegMantenimiento: FormGroup;
  empleados: EmpleadoDto[] = [];
  repuestos: RepuestoInsumoDto[] = [];
  fechaActual: Date = new Date();

  constructor(
    private fb: FormBuilder,
    public activeModal: NgbActiveModal,
    private cdr: ChangeDetectorRef
  ) {
    this.formularioRegMantenimiento= this.fb.group({
      maquinaSelec: [{ value: '', disabled: true }], // nunca editable
      tipoSeleccionado: ['', Validators.required],//cbox
      empleadoSeleccionado: ['', Validators.required],//cbox
      fecha: [this.formatDDMMYYYY(new Date()), Validators.required],
      repuestoSeleccionado: [''],
      cantidadSeleccionada: [null],
      //       repuestoSeleccionado: ['', Validators.required],
      // cantidadSeleccionada: [null, [Validators.required, Validators.min(1)]],
      observacion: [{ value: null, disabled: true }],//poner un limite de caracteres
      costo: [{ value: '', disabled: true }],
    });
  }

  ngOnInit(): void {
    if (this.maquina.id_bienes) {
      this.formularioRegMantenimiento.patchValue({ maquinaSelec: this.maquina?.nombre });
    }
    this.cargarEmpleados();
    this.cargarRepuestos();
    
    // Escuchar cambios en el select
  //   this.formularioRegMantenimiento.get('empleadoSeleccionado')?.valueChanges.subscribe(id => {
  //   const seleccionado = this.empleados.find(c => c.id_empleado=== +id);
  //   //this.formularioRegMantenimiento.get('unidad')?.setValue(seleccionado?.unidad ?? '');

  // });
  }

  cargarEmpleados(): void {
    this._servicioempleados
      .getSololistadoEmpleados()
      .pipe(take(1)) // toma solo la primera respuesta y se cierra el stream
      .subscribe((data) => {
        this.empleados = data;
        this.cdr.detectChanges(); // fuerza actualización del select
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

  registrarMantenimientos(): void {
    if (this.formularioRegMantenimiento.invalid) return;

    const fechaStr = this.formularioRegMantenimiento.value.fecha;
    const [dd, mm, yyyy] = fechaStr.split('/').map(Number);
    const fechaISO = new Date(yyyy, mm - 1, dd).toISOString();

    const request: RegistroMantenimientoDto = {
      id_maquina: this.maquina.id_bienes,
      id_responsable: this.formularioRegMantenimiento.value.empleadoSeleccionado,
      tipo: this.formularioRegMantenimiento.value.tipoSeleccionado,
      fecha: fechaISO,
      descripcion: this.formularioRegMantenimiento.value.observacion,
      costo: 0, // luego puedes calcularlo si aplica

      detalles: this.listaRepSelecionados.map(r => ({
        id_mantenimiento: 0, // lo llena backend
        id_bien_repuesto: r.id_bien_repuesto,
        cantidad: r.cantidad
      }))
    };

    this._servicioMantenimiento.createRegistoMantenimiento(request).subscribe({
      next: () => this.activeModal.close('guardar'),
      error: () => this._mensaje.error('Error al registrar mantenimiento'),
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

  //   seleccionarEmpleado(emp: any) {
  //   // 🔹 Patch al formulario usando la propiedad correcta del DTO de AsignarBien
  //   this.formularioRegMantenimiento.patchValue({
  //     idEmpleado: emp.idEmpleado, // <-- ya no id_Empleado
  //   });
  // }

    // 🔹 Método para agregar un repuesto a la lista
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
    // Tomamos el día actual, si no hay fecha usamos 1
    const day = this.fechaActual ? this.fechaActual.getDate() : 1;

    // Creamos nueva fecha con mes/año seleccionados y día actual
    const fechaParcial = new Date(fp.currentYear, fp.currentMonth, day);

    // Actualizamos this.fechaActual
    this.fechaActual = fechaParcial;

    // Actualizamos el formulario en dd/mm/yyyy
    this.formularioRegMantenimiento.patchValue({ fecha: this.formatDDMMYYYY(fechaParcial) });

    // Opcional: actualizar visualmente Flatpickr sin triggerChange infinito
    if (!fp.selectedDates.length) {
      fp.setDate(fechaParcial, false); // false = no dispara onChange de nuevo
    }

    this.cdr.detectChanges();
  }
}
