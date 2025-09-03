import { CategoriaBienDto } from 'src/app/features/inventarios-bienes/Dto/CategoriaBienDto';
import { RecargaService } from 'src/app/features/inventarios-bienes/services/Reload.service';
import { ModalService } from 'src/app/features/inventarios-bienes/services/modal.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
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
import { TipoBienService } from '../../../../services/tipoBien.service';
import { CategoriaService } from '../../../../services/categoriaBien.service';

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
  private _TipoBienService = inject(TipoBienService);
  private _categoriaService=inject(CategoriaService);

  ////------fromgrup de los formularios ------////
  formularioCategoria: FormGroup;

  ListaTipoBien: { id_tipo_bien: number; Nombre: string }[] = [];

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
      idCategoria: [0], // corresponde a idCategoria del DTO
      nombre: ['', [Validators.required, Validators.maxLength(100)]],
      descripcion: ['', [Validators.required, Validators.maxLength(100)]],
      Id_tipoBien: [null as number | null, Validators.required],
    });
  }

  ngOnInit() {
    this.CargarTipoBien();
  }

  ///Registro de nueva categoria
guardarCategoria() {
  const nueva = {
    nombre: this.formularioCategoria.value.nombre,
    descripcion: this.formularioCategoria.value.descripcion,
    Id_tipoBien: Number(this.formularioCategoria.value.Id_tipoBien),
  };

  console.log("➡️ Enviando nueva categoría (sin id):", nueva);

  this._categoriaService.create(nueva).subscribe({
    next: (nuevoId) => {
      console.log(" Categoría creada:", nuevoId);
      
      this.formularioCategoria.reset();

      //  cerrar el modal y devolver la categoría creada
      this.activeModal.close(nuevoId);
    },
    error: (err) => {
      console.error(" Error al crear categoría:", err);
    },
  });
}





  ///cargar tipo
  CargarTipoBien() {
    this._TipoBienService.getList().subscribe({
      next: (data) => {
        this.ListaTipoBien = data.map((tb: any) => ({
          id_tipo_bien: Number(tb.id_TipoBien),
          Nombre: tb.nombre,
        }));
        this.cdr.detectChanges(); //  Forzar refresco
        console.log(this.ListaTipoBien);
      },
      error: (err) => console.error('Error al cargar categorías:', err),
    });
  }
}
