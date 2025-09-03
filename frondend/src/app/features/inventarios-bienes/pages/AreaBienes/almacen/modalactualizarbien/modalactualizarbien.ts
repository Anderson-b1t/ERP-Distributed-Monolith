import { Component, Input, inject, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NgbActiveModal, NgbModalConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { StockService } from 'src/app/features/inventarios-bienes/services/stock.service';
import { CategoriaService } from 'src/app/features/inventarios-bienes/services/categoriaBien.service';
import { MensajeService } from 'src/app/features/inventarios-bienes/services/eventos.service';
import { RecargaService } from 'src/app/features/inventarios-bienes/services/Reload.service';
import { ModalService } from 'src/app/features/inventarios-bienes/services/modal.service';

@Component({
  selector: 'app-modalactualizarbien',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, CommonModule],
  templateUrl: './modalactualizarbien.html',
  styleUrls: ['./modalactualizarbien.css'],
  providers: [NgbModalConfig, NgbModal],
})
export class Modalactualizarbien {
  @Input() bien!: any; // el bien seleccionado

  formularioActualizar!: FormGroup;

  private _StockServicio = inject(StockService);
  

  private cdr = inject(ChangeDetectorRef);

  constructor(
    public activeModal: NgbActiveModal,
    config: NgbModalConfig,
    private modalService: NgbModal,
    private customModalService: ModalService,
    private fb: FormBuilder,
    private recargaService: RecargaService
  ) {}

  ngOnInit() {
    this.formularioActualizar = this.fb.group({
      cantidadTotal: [null, [Validators.required, Validators.min(1), Validators.max(500)]]
    });
  }

  onActualizarStock() {
    if (this.formularioActualizar.invalid) return;

    const diferencia: number = this.formularioActualizar.value.cantidadTotal!;
    this.activeModal.close({ cantidad: diferencia });
  }
}
