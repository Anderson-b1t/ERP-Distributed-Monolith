import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  Input,
  OnInit,
  QueryList,
  ViewChild,
  ViewChildren,
  ViewEncapsulation,
} from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CombustibleDto } from '../../../Dto/CombustibleDto';
import { CombustibleService } from '../../../services/Combustible.service';
import { ConCombustibleService } from '../../../services/ConCombustible.service';
import { MensajeService } from '../../../services/eventos.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { take } from 'rxjs';
import { RegConCombustibleDto } from '../../../Dto/ConCombustibleDto';
import flatpickr from 'flatpickr';
import { Spanish } from 'flatpickr/dist/l10n/es';
import { MaquinariaDto } from '../../../Dto/MaquinariaDto';

@Component({
  selector: 'app-modal-asignacion-comb',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './modal-asignacion-comb.html',
  styleUrl: './modal-asignacion-comb.css',
  encapsulation: ViewEncapsulation.None,
})
export class ModalAsignacionComb implements OnInit {
@ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
@ViewChild('fechaInput', { static: true }) fechaInput!: ElementRef<HTMLInputElement>; 
@ViewChildren('fechaInput') fechaInputs!: QueryList<ElementRef<HTMLInputElement>>;
@Input() maquina!: MaquinariaDto;

  // fpInstance: any;
  textoEmpleadoCtrl = new FormControl('');
  empleadosFiltrados: any[] = [];

  private _servicioCombustible = inject(CombustibleService);
  private _registroConsumoCombus = inject(ConCombustibleService);
  private _mensaje = inject(MensajeService);

  fpInstances: flatpickr.Instance[] = [];
  formularioRegConComb: FormGroup;
  combustibles: CombustibleDto[] = [];
  fechaActual: Date = new Date();

  constructor(
    private fb: FormBuilder,
    public activeModal: NgbActiveModal,
    private cdr: ChangeDetectorRef
  ) {
    this.formularioRegConComb = this.fb.group({
      maquinaSelec: [{ value: '', disabled: true }], // nunca editable
      combustibleSeleccionado: ['', Validators.required],
      cantidad: [null, [Validators.required, Validators.min(0.01)]],
      unidad: [{ value: '', disabled: true }],
      fecha: [this.formatDDMMYYYY(new Date()), Validators.required],
      observacion: [{ value: null, disabled: true }]
    });
  }

  ngOnInit(): void {
    if (this.maquina.id_bienes) {
      this.formularioRegConComb.patchValue({ maquinaSelec: this.maquina?.nombre });
    }
    this.cargarCombustibles();
    
    // Escuchar cambios en el select
    this.formularioRegConComb.get('combustibleSeleccionado')?.valueChanges.subscribe(id => {
    const seleccionado = this.combustibles.find(c => c.idCombustible === +id);
    this.formularioRegConComb.get('unidad')?.setValue(seleccionado?.unidad ?? '');

  });
  }

  cargarCombustibles(): void {
    this._servicioCombustible
      .getSololistadoCombustible()
      .pipe(take(1)) // toma solo la primera respuesta y se cierra el stream
      .subscribe((data) => {
        this.combustibles = data;
        this.cdr.detectChanges(); // fuerza actualización del select
      });
  }

  registrarConsumoCombustible(): void {
    if (this.formularioRegConComb.invalid) return;

    const fechaStr = this.formularioRegConComb.value.fecha;
    const [dd, mm, yyyy] = fechaStr.split('/').map(Number);
    const fechaISO = new Date(yyyy, mm - 1, dd).toISOString();

    const request: RegConCombustibleDto = {
      id_maquina: this.maquina.id_bienes,
      id_combustible: this.formularioRegConComb.value.combustibleSeleccionado,
      cantidadAsignada: this.formularioRegConComb.value.cantidad,
      fecha: fechaISO,
      observaciones: this.formularioRegConComb.value.observacion
    };

    this._registroConsumoCombus.createRegistoConsumoCombustible(request).subscribe({
      next: () => this.activeModal.close('guardar'),
      error: () => this._mensaje.error('Error al registrar consumo'),
    });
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
            this.formularioRegConComb.patchValue({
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
  const obs = this.formularioRegConComb.get('observacion');
  if (checked) {
    obs?.enable();
    obs?.setValue(obs?.value ?? '');
  } else {
    obs?.reset(null);
    obs?.disable();
  }
}

    seleccionarEmpleado(emp: any) {
    // 🔹 Patch al formulario usando la propiedad correcta del DTO de AsignarBien
    this.formularioRegConComb.patchValue({
      idEmpleado: emp.idEmpleado, // <-- ya no id_Empleado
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
    this.formularioRegConComb.patchValue({ fecha: this.formatDDMMYYYY(fechaParcial) });

    // Opcional: actualizar visualmente Flatpickr sin triggerChange infinito
    if (!fp.selectedDates.length) {
      fp.setDate(fechaParcial, false); // false = no dispara onChange de nuevo
    }

    this.cdr.detectChanges();
  }
}
