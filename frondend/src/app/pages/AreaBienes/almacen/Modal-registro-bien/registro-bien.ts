import { CategoriaBienDto } from '@/src/app/Dto/CategoriaBienDto';
import { RegistrarBienDto } from '@/src/app/Dto/RegistroBienDto';
import { MensajeService } from '@/src/app/Services/eventos.service';
import { RecargaService } from '@/src/app/Services/Reload.service';
import { CategoriaService } from '@/src/app/Services/service/categoriaBien.service';
import { ModalService } from '@/src/app/Services/service/modal.service';
import { RegistroBienService } from '@/src/app/Services/service/registroBIen.service';
import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  inject,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from '@angular/core';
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
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalRegistroCategoria } from 'src/app/pages/AreaBienes/almacen//modal-registro-categoria/modal-registro-categoria';
@Component({
  selector: 'app-registro-bien',
  imports: [
    NgbModule,
    FormsModule,
    NgbTypeaheadModule,
    NgbPaginationModule,
    ReactiveFormsModule,
    CommonModule,
  ],
  templateUrl: './registro-bien.html',
  styleUrl: './registro-bien.css',
  standalone: true,
})
export class RegistroBien implements OnInit {
  @Input() bienEncontrado: any;
  @ViewChild('modalCategoria') modalCategoria!: TemplateRef<any>;
  @ViewChild('fileInput') fileInput!: any;
  ///-------servicios de injectados----////
  private _registroBienServicio = inject(RegistroBienService);
  private _categoriaService = inject(CategoriaService);

  ////------fromgrup de los formularios ------////
  formularioRegistro: FormGroup;
  formularioCategoria: FormGroup;

  ///////////////variables
  listaCategorias: { idCategoria: number; nombre: string }[] = [];
  listaRegistros: RegistrarBienDto[] = [];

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
    this.formularioRegistro = this.fb.group({
      id_bienes: [0],
      nombre: ['', [Validators.required, Validators.maxLength(100)]],
      marca: ['', [Validators.required, Validators.maxLength(50)]],
      codigo: ['', [Validators.required, Validators.maxLength(50)]],
      imagen: [null],
      CantidadTotal: [0, [Validators.required, Validators.min(1)]],
      unidad: ['', [Validators.required]],
      fecha: ['', [Validators.required]],
      idCategoria: [null, [Validators.required]],
    });
    this.formularioCategoria = this.fb.group({
      id_categoria: [0],
      nombre: ['', [Validators.required, Validators.maxLength(100)]],
      descripcion: ['', [Validators.required, Validators.maxLength(100)]],
    });
  }

  ngOnInit() {
    this.cargarCategorias();
  }

  ///cargar categorias
  cargarCategorias() {
    this._categoriaService.getList().subscribe({
      next: (data) => {
        this.listaCategorias = data;
      },
      error: (err) => console.error('Error al cargar categorías:', err),
    });
  }

  /////funcion para registar bien
  registrarBien() {
    const request: RegistrarBienDto = {
      nombre: this.formularioRegistro.value.nombre,
      marca: this.formularioRegistro.value.marca,
      codigo: this.formularioRegistro.value.codigo,
      imagen: this.formularioRegistro.value.imagen ?? '',
      cantidadTotal: this.formularioRegistro.value.CantidadTotal ?? 0,
      unidad: this.formularioRegistro.value.unidad,
      fecha: new Date(this.formularioRegistro.value.fecha).toISOString(),
      idCategoria: this.formularioRegistro.value.idCategoria
        ? Number(this.formularioRegistro.value.idCategoria)
        : 0,
    };

    this._registroBienServicio.create(request).subscribe({
      next: () => {
        // this.obtenerRegistro();
        this.formularioRegistro.reset();
        this.cargarCategorias();
        ///recarga de tabla al registrar
        this.recargaService.dispararRecarga();
        //  limpiar también el input file
        if (this.fileInput) {
          this.fileInput.nativeElement.value = '';
        }
      },
      error: (err) => {
        console.error('Error al agregar registro:', err);
      },
    });
  }

  ///validaciones de inputs registrobien
  get nombresUnicos(): string[] {
    return Array.from(new Set(this.listaRegistros.map((r) => r.nombre)));
  }

  get marcasUnicas(): string[] {
    return Array.from(new Set(this.listaRegistros.map((r) => r.marca)));
  }

  get codigosUnicos(): string[] {
    return Array.from(new Set(this.listaRegistros.map((r) => r.codigo)));
  }

  /////Selecionador de imagen Carpeta
  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.formularioRegistro.patchValue({
          imagen: reader.result as string,
        });
      };
      reader.readAsDataURL(file);
    }
  }

  openCategoriaModal() {
    const modalRef = this.modalService.open(ModalRegistroCategoria, { size: 'md' });
    modalRef.result
      .then((result) => {
        if (result === 'guardar') {
          // Aquí puedes manejar lo que retorna guardarCategoria()
          console.log('Categoría guardada');
        }
      })
      .catch(() => {});
  }
}
