import {
  Component,
  inject,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
  ChangeDetectorRef,
  ElementRef,
  ViewEncapsulation,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  NgbModal,
  NgbModalConfig,
  NgbModule,
  NgbTypeaheadModule,
  NgbPaginationModule,
  NgbActiveModal,
  NgbDateStruct,
} from '@ng-bootstrap/ng-bootstrap';
import { ModalRegistroCategoria } from '../modal-registro-categoria/modal-registro-categoria';
import { RecargaService } from 'src/app/features/inventarios-bienes/services/Reload.service';
import { CategoriaService } from 'src/app/features/inventarios-bienes/services/categoriaBien.service';
import { ModalService } from 'src/app/features/inventarios-bienes/services/modal.service';
import { RecepcionBienesService } from 'src/app/features/inventarios-bienes/services/RecepcionBienes.service';
import { MensajeService } from 'src/app/features/inventarios-bienes/services/eventos.service';
import {
  CreateRecepcionBinesDto,
  RecepcionBinesDto,
} from 'src/app/features/inventarios-bienes/Dto/RecepcionBinesDto';

import flatpickr from 'flatpickr';
import { Spanish } from 'flatpickr/dist/l10n/es.js';

import { FormControl } from '@angular/forms';

@Component({
  selector: 'app-registro-bien',
  standalone: true,
  imports: [
    NgbModule,
    FormsModule,
    ReactiveFormsModule,
    NgbTypeaheadModule,
    NgbPaginationModule,
    CommonModule,
  ],
  templateUrl: './registro-bien.html',
  styleUrls: ['./registro-bien.css'],
  encapsulation: ViewEncapsulation.None,
})
export class RegistroBien implements OnInit {
  @Input() bienEncontrado: any;
  @ViewChild('modalCategoria') modalCategoria!: TemplateRef<any>;
  @ViewChild('fileInput') fileInput!: any;
  @ViewChild('fechaInput', { static: true }) fechaInput!: ElementRef;

  fpInstance: any;

  private _recepcionBienService = inject(RecepcionBienesService);
  private _categoriaService = inject(CategoriaService);
  private _mensaje = inject(MensajeService);
  modoRegistro: 'manual' | 'automatico' = 'manual';
  formularioRegistro: FormGroup;
  listaCategorias: { idCategoria: number; nombre: string }[] = [];
  listaRegistros: RecepcionBinesDto[] = [];
  botonActivo: boolean = false;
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
      nombre: ['', [Validators.required, Validators.maxLength(100)]],
      marca: ['', [Validators.maxLength(50)]],
      codigo: ['', [Validators.maxLength(50)]],
      cantidadTotal: [0, [Validators.required, Validators.min(1)]],
      unidad: ['', Validators.required],
      fecha: ['', Validators.required],
      tipoMovimiento: ['Ingreso Stock'],
      descripcion: [{ value: null, disabled: true }],
      agregarCategoriaBtn: [{ value: null, disabled: true }],
      imagenBase64: [null], // ✅ aquí guardamos la imagen seleccionada
      idAlmacen: [1, Validators.required],
      idCategoria: ['', Validators.required],
    });
  }

  ngAfterViewInit(): void {
    this.fpInstance = flatpickr(this.fechaInput.nativeElement, {
      allowInput: true,
      static: true,
      dateFormat: 'd/m/Y',
      locale: Spanish,
    });
  }

  abrirCalendario(): void {
    this.fpInstance.open();
  }

  ngOnInit() {
    this.cargarCategorias();
    this.botonActivo = this.formularioRegistro.get('categoria')?.value !== null;
  }

  onToggleCheckbox(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    this.botonActivo = checked;
  }

  // --------------------- REGISTRO ---------------------
  registrarBien() {
    const idCategoria = this.formularioRegistro.value.idCategoria;
    console.log('📌 idCategoria del formulario:', idCategoria);

    if (!idCategoria) {
      this._mensaje.error('Debe seleccionar una categoría');
      return;
    }

    const selectedCat = this.listaCategorias.find((c) => c.idCategoria === Number(idCategoria));
    console.log('📌 selectedCat:', selectedCat);

    const request: CreateRecepcionBinesDto = {
      nombre: this.formularioRegistro.value.nombre,
      marca: this.formularioRegistro.value.marca || null,
      codigo: this.formularioRegistro.value.codigo || null,
      cantidadTotal: this.formularioRegistro.value.cantidadTotal ?? 0,
      unidad: this.formularioRegistro.value.unidad || null,
      fecha: new Date(this.formularioRegistro.value.fecha).toISOString(),
      tipoMovimiento: this.formularioRegistro.value.tipoMovimiento || 'Ingreso Stock',
      descripcion: this.formularioRegistro.value.descripcion || null,
      imagen: this.formularioRegistro.value.imagenBase64 ?? null, // ✅ importante
      idCategoria: selectedCat ? selectedCat.idCategoria : Number(idCategoria),
      categoriaNombre: selectedCat ? selectedCat.nombre : '',
      idAlmacen: this.formularioRegistro.value.idAlmacen ?? 1,
    };

    console.log(' Datos enviados al backend:', request);

    this._recepcionBienService.create(request).subscribe({
      next: () => {
        this.formularioRegistro.reset({
          idCategoria: null,
          idAlmacen: 1,
          tipoMovimiento: 'Ingreso Stock',
        });
        this.cargarCategorias();
        this.recargaService.dispararRecarga();

        if (this.fileInput) this.fileInput.nativeElement.value = '';
        this._recepcionBienService.getStockBajo();
        this.activeModal.close('guardar');
      },
      error: (err) => console.error('Error al registrar bien:', err),
    });
  }

  // --------------------- OBTENER CATEGORIA ---------------------
  onCategoriaChange(event: any) {
    const value = event.target.value;

    // Convertimos a número solo si existe
    const selectedId = value !== '' ? Number(value) : null;

    const selectedCat = this.listaCategorias.find((c) => c.idCategoria === selectedId);

    // Actualizamos el formulario
    this.formularioRegistro.patchValue({
      idCategoria: selectedId,
      categoriaNombre: selectedCat ? selectedCat.nombre : null,
    });

    console.log('📌 idCategoria seleccionado:', selectedId);
    console.log('📌 selectedCat:', selectedCat);
  }

  // --------------------- IMAGEN ---------------------
  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        this._mensaje.error('Solo se permiten archivos de imagen');
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        this.formularioRegistro.patchValue({ imagenBase64: reader.result as string });
        this.formularioRegistro.get('imagenBase64')?.markAsDirty();
        this.formularioRegistro.markAsDirty();
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    }
  }

  // ✅ Método para limpiar imagen
  limpiarImagen(): void {
    this.formularioRegistro.patchValue({ imagenBase64: null });
    if (this.fileInput) this.fileInput.nativeElement.value = '';
    this.cdr.detectChanges();
  }

  // --------------------- CATEGORIAS ---------------------
  cargarCategorias() {
    this._categoriaService.getList().subscribe({
      next: (data) => {
        this.listaCategorias = data.map((tb: any) => ({
          idCategoria: Number(tb.id_Categoria), // <-- CORREGIDO
          nombre: tb.nombre,
        }));
        console.log('📌 Lista de categorías cargadas:', this.listaCategorias);
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar categorías:', err),
    });
  }

  openCategoriaModal() {
    const modalRef = this.modalService.open(ModalRegistroCategoria, { size: 'md' });

    modalRef.result
      .then((nuevoId: number) => {
        if (nuevoId) {
          console.log('✅ Categoría guardada con ID:', nuevoId);
          this.cargarCategoriasYSeleccionar(nuevoId);
        }
      })
      .catch(() => {});
  }

  cargarCategoriasYSeleccionar(nuevoId?: number) {
    this._categoriaService.getList().subscribe({
      next: (data) => {
        this.listaCategorias = data.map((tb: any) => ({
          idCategoria: Number(tb.id_Categoria), // <-- CORREGIDO
          nombre: tb.nombre,
        }));

        if (nuevoId) {
          this.formularioRegistro.patchValue({ idCategoria: nuevoId });
        }

        console.log('📌 Lista de categorías cargadas (post-modal):', this.listaCategorias);
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar categorías:', err),
    });
  }

  // --------------------- DATAS ---------------------
  get nombresUnicos(): string[] {
    return Array.from(new Set(this.listaRegistros.map((r) => r.nombre || ''))).filter((n) => n);
  }
  get marcasUnicas(): string[] {
    return Array.from(new Set(this.listaRegistros.map((r) => r.marca || ''))).filter((m) => m);
  }
  get codigosUnicos(): string[] {
    return Array.from(new Set(this.listaRegistros.map((r) => r.codigo || ''))).filter((c) => c);
  }

  toggleDescripcion(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    const descripcionControl = this.formularioRegistro.get('descripcion');

    if (checked) {
      descripcionControl?.enable();
      if (!descripcionControl?.value) descripcionControl?.setValue('');
    } else {
      descripcionControl?.setValue(null);
      descripcionControl?.disable();
    }
  }

  toggleCategoriaBtn(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    const btnControl = this.formularioRegistro.get('agregarCategoriaBtn');

    if (checked) {
      btnControl?.enable();
    } else {
      btnControl?.disable();
    }
  }

/////////////buscar automatico 

buscarBien() {
  const query = this.formularioRegistro.get('nombre')?.value;
  if (!query) return;

  this._recepcionBienService.buscarImagenGoogle(query).subscribe({
    next: (data: any) => {
      this.formularioRegistro.patchValue({
        nombre: data.nombre,
        marca: data.marca,
        codigo: data.codigo,
        fecha: data.fecha,
        imagenBase64: data.imagenBase64
      });
    },
    error: () => this._mensaje.error('No se encontró el bien'),
  });
}



}
