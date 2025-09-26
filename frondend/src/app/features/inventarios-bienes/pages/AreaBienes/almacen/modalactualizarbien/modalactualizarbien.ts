import { Component, Input, inject, ChangeDetectorRef } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NgbActiveModal, NgbModalConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { StockService } from 'src/app/features/inventarios-bienes/services/stock.service';
import { MensajeService } from 'src/app/features/inventarios-bienes/services/eventos.service';
import { RecargaService } from 'src/app/features/inventarios-bienes/services/Reload.service';
import { ModalService } from 'src/app/features/inventarios-bienes/services/modal.service';
import { StockDto } from '../../../../Dto/StockDto';
import { RecepcionBienesService } from '../../../../services/RecepcionBienes.service';

@Component({
  selector: 'app-modalactualizarbien',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, CommonModule],
  templateUrl: './modalactualizarbien.html',
  styleUrls: ['./modalactualizarbien.css'],
  providers: [NgbModalConfig, NgbModal],
})
export class Modalactualizarbien {
  @Input() bien!: StockDto; 
  formularioActualizar!: FormGroup;
  precioActivo = false;
  observacionActivo = false;

  private _StockServicio = inject(StockService);
  private _mesaje = inject(MensajeService);
  private cdr = inject(ChangeDetectorRef);
  private _RecepcionBiensrvice = inject(RecepcionBienesService);

  constructor(
    public activeModal: NgbActiveModal,
    config: NgbModalConfig,
    private modalService: NgbModal,
    private fb: FormBuilder,
  ) {}

  ngOnInit() {
    this.formularioActualizar = this.fb.group({
      Cantidad: [null, [Validators.required, Validators.min(1)]],
         PrecioUnitario: [{ 
      value: this.bien.precioUnitario 
        ? this.bien.precioUnitario.toFixed(2)   // 🔹 Fuerza 2 decimales
        : null, 
      disabled: true 
    }],
      Observacion: [{ value: this.bien.observacion ?? '', disabled: true }],
    });
  }

  // Activar/Desactivar PrecioUnitario
  togglePrecio(event: any) {
    this.precioActivo = event.target.checked;
    const control = this.formularioActualizar.get('PrecioUnitario');
    if (this.precioActivo) control?.enable();
    else control?.disable();
  }

  // Activar/Desactivar Observacion
  toggleObservacion(event: any) {
    this.observacionActivo = event.target.checked;
    const control = this.formularioActualizar.get('Observacion');
    if (this.observacionActivo) control?.enable();
    else control?.disable();
  }

  // Al presionar guardar
  onActualizarStock() {
    if (this.formularioActualizar.valid) {
      const dto: StockDto = {
        ...this.bien, // conservamos todos los campos originales
        cantidad: this.formularioActualizar.get('Cantidad')?.value,
        precioUnitario: this.formularioActualizar.get('PrecioUnitario')?.value,
        observacion: this.formularioActualizar.get('Observacion')?.value,
      };

      this.activeModal.close(dto); // devolvemos el stock actualizado al padre
    }
  }
}
