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

@Component({
  selector: 'app-modal-asignacion-comb',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './modal-asignacion-comb.html',
  styleUrl: './modal-asignacion-comb.css',
  encapsulation: ViewEncapsulation.None,
})
export class ModalAsignacionComb implements OnInit {
  @ViewChild('fileInput') fileInput!: any;
  @ViewChild('fechaInput', { static: true }) fechaInput!: ElementRef;
  @ViewChildren('fechaInput') fechaInputs!: QueryList<ElementRef>;
  @Input() maquinaId: number | null = null;

  fpInstance: any;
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
    private cdr: ChangeDetectorRef,
  ) {
    this.formularioRegConComb = this.fb.group({
      maquinaSelec: [''],
      combustibleSeleccionado: ['', Validators.required],
      cantidad: ['', Validators.required],
      unidad: ['galones'],
      fecha: [this.formatDDMMYYYY(new Date())],
      observacion: [{ value: null, disabled: true }],
    });
  }

  ngOnInit(): void {
    if (this.maquinaId) {
      this.formularioRegConComb.patchValue({ maquinaSelec: this.maquinaId });
    }
    this.cargarCombustibles();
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
      id_maquina: this.formularioRegConComb.value.maquinaSelec,
      id_combustible: this.formularioRegConComb.value.combustibleSeleccionado,
      cantidadAsignada: this.formularioRegConComb.value.cantidad,
      fecha: fechaISO,
      observaciones: this.formularioRegConComb.value.observacion,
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
    const dd = String(fecha.getDate()).padStart(2, '0');
    const mm = String(fecha.getMonth() + 1).padStart(2, '0');
    const yyyy = fecha.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }

  abrirCalendario(index = 0): void {
    if (this.fpInstances[index]) {
      this.fpInstances[index].open();
    }
  }
  toggleOBSERVACION(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    const OBSERVA = this.formularioRegConComb.get('observacion');
    if (checked) {
      OBSERVA?.enable();
      if (!OBSERVA?.value) OBSERVA?.setValue('');
    } else {
      OBSERVA?.setValue(null);
      OBSERVA?.disable();
    }
  }

    seleccionarEmpleado(emp: any) {
    // 🔹 Patch al formulario usando la propiedad correcta del DTO de AsignarBien
    this.formularioRegConComb.patchValue({
      idEmpleado: emp.idEmpleado, // <-- ya no id_Empleado
    });
  }

}
