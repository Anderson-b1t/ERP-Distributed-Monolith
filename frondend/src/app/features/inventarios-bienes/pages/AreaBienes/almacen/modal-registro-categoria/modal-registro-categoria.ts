import { CategoriaBienDto } from 'src/app/features/inventarios-bienes/Dto/CategoriaBienDto';
import { RecargaService } from 'src/app/features/inventarios-bienes/services/Reload.service';
import { ModalService } from 'src/app/features/inventarios-bienes/services/modal.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import {
  NgbActiveModal,
  NgbModal,
  NgbModalConfig,
  NgbModule,
  NgbPaginationModule,
  NgbTypeaheadModule,
} from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-modal-registro-categoria',
  imports: [
    NgbModule,
    FormsModule,
    NgbTypeaheadModule,
    NgbPaginationModule,
    ReactiveFormsModule,
    CommonModule,
  ],
  templateUrl: './modal-registro-categoria.html',
  styleUrl: './modal-registro-categoria.css',
})
export class ModalRegistroCategoria {
  ///////////////variables
  listaCategorias: { idCategoria: number; nombre: string }[] = [];

  ////------fromgrup de los formularios ------////
  formularioCategoria: FormGroup;

  constructor(
    public activeModal: NgbActiveModal,
    config: NgbModalConfig,
    private modalService: NgbModal,
    private customModalService: ModalService,
    private router: Router,
    private fb: FormBuilder,
    private recargaService: RecargaService,
    private cdr: ChangeDetectorRef,
  ) {
    this.formularioCategoria = this.fb.group({
      id_categoria: [0],
      nombre: ['', [Validators.required, Validators.maxLength(100)]],
      descripcion: ['', [Validators.required, Validators.maxLength(100)]],
    });
  }

  ///Registro de nueva categoria
  guardarCategoria() {
    const nueva: CategoriaBienDto = {
      idCategoria: this.listaCategorias.length + 1,
      nombre: this.formularioCategoria.value.nombre,
      descripcion: this.formularioCategoria.value.descripcion,
    };
    this.listaCategorias.push(nueva);
    this.formularioCategoria.reset();
  }
}
