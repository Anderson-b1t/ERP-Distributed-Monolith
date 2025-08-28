import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { RegistrarBienDto } from 'src/app/features/inventarios-bienes/Dto/RegistroBienDto';
import { MensajeService } from 'src/app/features/inventarios-bienes/services/eventos.service';
import { RecargaService } from 'src/app/features/inventarios-bienes/services/Reload.service';
import { CategoriaService } from 'src/app/features/inventarios-bienes/services/categoriaBien.service';
import { ModalService } from 'src/app/features/inventarios-bienes/services/modal.service';
import { RegistroBienService } from 'src/app/features/inventarios-bienes/services/registroBIen.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, Input } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import {
  NgbModal,
  NgbModalConfig,
  NgbModule,
  NgbPaginationModule,
  NgbTypeaheadModule,
} from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-modalactualizarbien',
  imports: [
    FormsModule,
    NgbTypeaheadModule,
    NgbPaginationModule,
    ReactiveFormsModule,
    CommonModule,
    NgbModule,
  ],
  templateUrl: './modalactualizarbien.html',
  styleUrl: './modalactualizarbien.css',
  providers: [NgbModalConfig, NgbModal],
})
export class Modalactualizarbien {
  @Input() bien: any; // recibimos el bien seleccionado

  ///-------servicios de injectados----////
  private _registroBienServicio = inject(RegistroBienService);
  private _categoriaService = inject(CategoriaService);
  private _eventservice = inject(MensajeService);

  ////filtro de busqueda Actualizar----/////
  filtroBusqueda: string = '';
  resultadosBusqueda: RegistrarBienDto[] = [];

  ////------fromgrup de los formularios ------////
  formularioActualizar!: FormGroup;

  constructor(
    public activeModal: NgbActiveModal,
    config: NgbModalConfig,
    private modalService: NgbModal,
    private customModalService: ModalService,
    private router: Router,
    private fb: FormBuilder,
    private recargaService: RecargaService,
    private cdr: ChangeDetectorRef,
  ) {}


ngOnInit() {
  this.formularioActualizar = this.fb.group({
    cantidadTotal: [
      null, // <-- empieza vacío
      [Validators.required, Validators.min(1), Validators.max(500)]
    ]
  });
}



  ////////////metodo actualizar para el modal
onActualizarStock() {
  if (this.formularioActualizar.invalid) return;

  const diferencia = this.formularioActualizar.value.cantidadTotal;
  console.log('Diferencia enviada al padre:', diferencia);

  this.activeModal.close({ cantidad: diferencia });
}

}