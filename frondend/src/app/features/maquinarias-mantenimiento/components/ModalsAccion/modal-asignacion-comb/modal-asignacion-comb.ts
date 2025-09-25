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
  styleUrls: ['./modal-asignacion-comb.css'],
  encapsulation: ViewEncapsulation.None,
})
export class ModalAsignacionComb implements OnInit {
<<<<<<< Updated upstream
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
=======
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  @ViewChild('fechaInput', { static: true }) fechaInput!: ElementRef<HTMLInputElement>;
  @ViewChildren('fechaInput') fechaInputs!: QueryList<ElementRef<HTMLInputElement>>;

  @Input() maquina!: MaquinariaDto;
>>>>>>> Stashed changes

  fpInstances: flatpickr.Instance[] = [];
  formularioRegConComb: FormGroup;
  combustibles: CombustibleDto[] = [];
  fechaActual: Date = new Date();


  private _servicioCombustible = inject(CombustibleService);
  private _registroConsumoCombus = inject(ConCombustibleService);
  private _mensaje = inject(MensajeService);

  constructor(
    private fb: FormBuilder,
    public activeModal: NgbActiveModal,
    private cdr: ChangeDetectorRef
  ) {
    this.formularioRegConComb = this.fb.group({
<<<<<<< Updated upstream
      maquinaSelec: [{ value: '', disabled: true }], // nunca editable
=======
      maquinaSelec: [{ value: '', disabled: true }],
>>>>>>> Stashed changes
      combustibleSeleccionado: ['', Validators.required],
      cantidad: [null, [Validators.required, Validators.min(0.01)]],
      unidad: [{ value: '', disabled: true }],
      fecha: [this.formatDDMMYYYY(new Date()), Validators.required],
<<<<<<< Updated upstream
      observacion: [{ value: null, disabled: true }]
=======
      observacion: [{ value: null, disabled: true }],
>>>>>>> Stashed changes
    });
  }

  ngOnInit(): void {
<<<<<<< Updated upstream
    if (this.maquina.id_bienes) {
      this.formularioRegConComb.patchValue({ maquinaSelec: this.maquina?.nombre });
    }
    this.cargarCombustibles();
    
    // Escuchar cambios en el select
    this.formularioRegConComb.get('combustibleSeleccionado')?.valueChanges.subscribe(id => {
    const seleccionado = this.combustibles.find(c => c.idCombustible === +id);
    this.formularioRegConComb.get('unidad')?.setValue(seleccionado?.unidad ?? '');

  });
=======
    if (this.maquina?.id_bienes) {
      this.formularioRegConComb.patchValue({ maquinaSelec: this.maquina?.nombre });
    }
    this.cargarCombustibles();

    this.formularioRegConComb.get('combustibleSeleccionado')?.valueChanges.subscribe((id) => {
      const seleccionado = this.combustibles.find((c) => c.idCombustible === +id);
      this.formularioRegConComb.get('unidad')?.setValue(seleccionado?.unidad ?? '');
    });
>>>>>>> Stashed changes
  }

  cargarCombustibles(): void {
    this._servicioCombustible
      .getSololistadoCombustible()
      .pipe(take(1))
      .subscribe((data) => {
        this.combustibles = data;
        this.cdr.detectChanges();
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
      });

      this.fpInstances[index] = fp;
    });
  }

  private formatDDMMYYYY(fecha: Date): string {
<<<<<<< Updated upstream
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(fecha);
=======
    return new Intl.DateTimeFormat('es-PE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(fecha);
>>>>>>> Stashed changes
  }

  abrirCalendario(index = 0): void {
    if (this.fpInstances[index]) {
      this.fpInstances[index].open();
    }
  }

  toggleOBSERVACION(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
<<<<<<< Updated upstream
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

=======
    const obs = this.formularioRegConComb.get('observacion');
    if (checked) {
      obs?.enable();
      obs?.setValue(obs?.value ?? '');
    } else {
      obs?.reset(null);
      obs?.disable();
    }
  }
>>>>>>> Stashed changes
}
