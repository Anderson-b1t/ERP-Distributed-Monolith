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
  ViewChildren,
  QueryList,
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
  @ViewChildren('fechaInput') fechaInputs!: QueryList<ElementRef>;

  fpInstance: any;

  private _recepcionBienService = inject(RecepcionBienesService);
  private _categoriaService = inject(CategoriaService);
  private _mensaje = inject(MensajeService);
  modoRegistro: 'manual' | 'automatico' = 'manual';
  formularioRegistro: FormGroup;
  listaCategorias: { idCategoria: number; nombre: string }[] = [];
  listaRegistros: RecepcionBinesDto[] = [];
  botonActivo: boolean = false;
  fechaActual: Date = new Date();
  fpInstances: flatpickr.Instance[] = [];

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
      imagen: [null],
      idAlmacen: [1, Validators.required],
      idCategoria: ['', Validators.required],
    });
  }

  ////////configuracion fecha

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
            this.formularioRegistro.patchValue({ fecha: this.formatDDMMYYYY(this.fechaActual) });
            this.cdr.detectChanges();
          }
        },
        onMonthChange: () => this.actualizarInputParcial(fp),
        onYearChange: () => this.actualizarInputParcial(fp),
      });

      this.fpInstances[index] = fp;
    });
  }

  /** Actualiza el input si cambia solo mes o año */
  /** Actualiza el input si cambia solo mes o año */
  private actualizarInputParcial(fp: any): void {
    // Tomamos el día actual, si no hay fecha usamos 1
    const day = this.fechaActual ? this.fechaActual.getDate() : 1;

    // Creamos nueva fecha con mes/año seleccionados y día actual
    const fechaParcial = new Date(fp.currentYear, fp.currentMonth, day);

    // Actualizamos this.fechaActual
    this.fechaActual = fechaParcial;

    // Actualizamos el formulario en dd/mm/yyyy
    this.formularioRegistro.patchValue({ fecha: this.formatDDMMYYYY(fechaParcial) });

    // Opcional: actualizar visualmente Flatpickr sin triggerChange infinito
    if (!fp.selectedDates.length) {
      fp.setDate(fechaParcial, false); // false = no dispara onChange de nuevo
    }

    this.cdr.detectChanges();
  }

  /** Convierte Date a dd/mm/yyyy */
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

  ///////////////////////

  ngOnInit() {
    this.cargarCategorias();
    this.botonActivo = this.formularioRegistro.get('categoria')?.value !== null;
  }

  onToggleCheckbox(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    this.botonActivo = checked;
  }

  // --------------------- REGISTRO ---------------------
  registrarBienManual() {
    const idCategoria = this.formularioRegistro.value.idCategoria;
    if (!idCategoria) {
      this._mensaje.error('Debe seleccionar una categoría');
      return;
    }

    const selectedCat = this.listaCategorias.find((c) => c.idCategoria === Number(idCategoria));

    // Convertimos la fecha a ISO
    const fechaStr = this.formularioRegistro.value.fecha;
    const [dd, mm, yyyy] = fechaStr.split('/').map(Number);
    const fechaISO = new Date(yyyy, mm - 1, dd).toISOString();

    const request: CreateRecepcionBinesDto = {
      nombre: this.formularioRegistro.value.nombre,
      marca: this.formularioRegistro.value.marca || null,
      codigo: this.formularioRegistro.value.codigo || null,
      cantidadTotal: this.formularioRegistro.value.cantidadTotal ?? 0,
      unidad: this.formularioRegistro.value.unidad || null,
      fecha: fechaISO,
      tipoMovimiento: this.formularioRegistro.value.tipoMovimiento || 'Ingreso Stock',
      descripcion: this.formularioRegistro.value.descripcion || null,
      idCategoria: selectedCat ? selectedCat.idCategoria : Number(idCategoria),
      categoriaNombre: selectedCat ? selectedCat.nombre : '',
      idAlmacen: this.formularioRegistro.value.idAlmacen ?? 1,
      imagen: null, // Solo subimos el archivo
    };

    // 1️⃣ Crear el bien
    this._recepcionBienService.create(request).subscribe({
      next: (nuevoBien: any) => {
        const idBienes = nuevoBien.id; // ahora sí tiene valor
        console.log('✅ Bien creado con ID:', idBienes);

        if (this.selectedFile) {
          this._recepcionBienService.uploadFoto(idBienes, this.selectedFile).subscribe({
            next: (urlFoto) => {
              console.log('Foto subida correctamente:', urlFoto);
              this.limpiarDespuesRegistro();
                this._recepcionBienService.dispararRefresco();
            },
            error: (err) => console.error('❌ Error al subir foto:', err),
          });
        } else {
          this.limpiarDespuesRegistro();
           this._recepcionBienService.dispararRefresco(); 
        }
      },
      error: (err) => console.error('❌ Error al registrar bien:', err),
    });
  }

  // --------------------- LIMPIEZA POST-REGISTRO ---------------------
  private limpiarDespuesRegistro() {
    this.formularioRegistro.reset({
      nombre: '',
      marca: '',
      codigo: '',
      cantidadTotal: 0,
      unidad: '',
      fecha: this.formatDDMMYYYY(new Date()),
      tipoMovimiento: 'Ingreso Stock',
      descripcion: null,
      agregarCategoriaBtn: null,
      imagen: null,
      idAlmacen: 1,
      idCategoria: null,
    });

    this.formularioRegistro.get('descripcion')?.disable();
    this.formularioRegistro.markAsPristine();
    this.formularioRegistro.markAsUntouched();
    this.formularioRegistro.updateValueAndValidity();

    if (this.fileInput) this.fileInput.nativeElement.value = '';
    this.selectedFile = null;

    this.cargarCategorias();
    this.recargaService.dispararRecarga();
    this._recepcionBienService.getStockBajo();

    this.cdr.detectChanges();
    this.activeModal.close('guardar');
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
  selectedFile: File | null = null;

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this._mensaje.error('Solo se permiten archivos de imagen');
      return;
    }

    this.selectedFile = file;

    // Vista previa en base64
    const reader = new FileReader();
    reader.onload = () => {
      this.formularioRegistro.patchValue({ imagen: reader.result as string });
      this.cdr.detectChanges();
    };
    reader.readAsDataURL(file);
  }
  ////vista previw

  get imagenVistaPrevia(): string | null {
    // Prioriza archivo local (base64), luego URL
    return this.formularioRegistro.get('imagen')?.value || null;
  }

  // ✅ Método para limpiar imagen
  limpiarImagen(): void {
    this.formularioRegistro.patchValue({ imagen: null });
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

  ////////registro automatico

  registrarBienAutomatico() {
    const idCategoria = this.formularioRegistro.value.idCategoria;
    if (!idCategoria) {
      this._mensaje.error('Debe seleccionar una categoría');
      return;
    }

    const selectedCat = this.listaCategorias.find((c) => c.idCategoria === Number(idCategoria));

    const fechaStr = this.formularioRegistro.value.fecha;
    const [dd, mm, yyyy] = fechaStr.split('/').map(Number);
    const fechaISO = new Date(yyyy, mm - 1, dd).toISOString();

    const request: CreateRecepcionBinesDto = {
      nombre: this.formularioRegistro.value.nombre,
      marca: this.formularioRegistro.value.marca || null,
      codigo: this.formularioRegistro.value.codigo || null,
      cantidadTotal: this.formularioRegistro.value.cantidadTotal ?? 0,
      unidad: this.formularioRegistro.value.unidad || null,
      fecha: fechaISO,
      tipoMovimiento: this.formularioRegistro.value.tipoMovimiento || 'Ingreso Stock',
      descripcion: this.formularioRegistro.value.descripcion || null,
      idCategoria: selectedCat ? selectedCat.idCategoria : Number(idCategoria),
      categoriaNombre: selectedCat ? selectedCat.nombre : '',
      idAlmacen: this.formularioRegistro.value.idAlmacen ?? 1,
      imagen: null, // Aquí no enviamos la URL al crear
    };

    this._recepcionBienService.create(request).subscribe({
      next: (nuevoBien: any) => {
        const idBienes = nuevoBien.id;

        // Subimos la imagen desde URL si existe
        const urlImagen = this.formularioRegistro.value.imagen;
        if (urlImagen) {
          this._recepcionBienService.guardarImagenDesdeUrl(idBienes, urlImagen).subscribe({
            next: (urlFoto) => {
              console.log('Imagen desde URL guardada correctamente:', urlFoto);
              this.limpiarDespuesRegistro();
            },
            error: (err) => console.error('Error al guardar imagen desde URL:', err),
          });
        } else {
          this.limpiarDespuesRegistro();
        }
      },
      error: (err) => console.error('Error al registrar bien automático:', err),
    });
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
          imagen: data.imagen,
        });
      },
      error: () => this._mensaje.error('No se encontró el bien'),
    });
  }
}
