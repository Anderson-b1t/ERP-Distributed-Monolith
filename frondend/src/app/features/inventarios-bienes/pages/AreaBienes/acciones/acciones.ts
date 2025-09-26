import { Component, ElementRef, Input, ViewChild, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';
import { RegistrarBienDto } from 'src/app/features/inventarios-bienes/Dto/RegistroBienDto';
import { RegistroBienService } from 'src/app/features/inventarios-bienes/services/registroBIen.service';
import { RecepcionBinesDto, UpdateRecepcionBinesDto } from '../../../Dto/RecepcionBinesDto';
import { RecepcionBienesService } from '../../../services/RecepcionBienes.service';
import { CategoriaService } from '../../../services/categoriaBien.service';
import { ChangeDetectorRef } from '@angular/core';
import { MensajeService } from 'src/app/features/inventarios-bienes/services/eventos.service';
import flatpickr from 'flatpickr';
import { Spanish } from 'flatpickr/dist/l10n/es.js';
import { AuthService } from '@/src/app/features/Aut/services/Auth.service';

@Component({
  selector: 'app-Modaleditar',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './Modaleditar.html',
})
export class ModalEditar {
  @Input() bien!: RecepcionBinesDto; // recibe el bien a editar
  @ViewChild('fileInput') fileInput!: any;
  @ViewChild('fechaInput', { static: true }) fechaInput!: ElementRef;

  formularioEditar!: FormGroup;
  archivoSeleccionado: File | null = null;
  listaCategorias: any[] = []; // se llena desde el servicio

  private fb = inject(FormBuilder);
  private _RecepcionBiensrvice = inject(RecepcionBienesService);
  private _categoriasservice = inject(CategoriaService);
  public activeModal = inject(NgbActiveModal);
  private cdr = inject(ChangeDetectorRef);
  private _mensajeService = inject(MensajeService);
  private authService = inject(AuthService);
  fpInstance: any;
  fechaActual: Date = new Date();
  idAlmacen!: number | null;

  ngOnInit() {
    console.log('los bienes que bieneen son:', this.bien);

    const almacen = this.authService.getIdAlmacen();
    if (!almacen) {
      console.error('No se encontró el almacén del usuario logueado.');
      return;
    }
    this.idAlmacen = almacen;

    this.formularioEditar = this.fb.group({
      nombre: [this.bien?.nombre || ''],
      marca: [this.bien?.marca || ''],
      codigo: [this.bien?.codigo || ''],
      cantidadTotal: [this.bien?.cantidadTotal || 0],
      unidad: [this.bien?.unidad || ''],
      fecha: [this.formatDDMMYYYYHHMM(this.bien.fecha)],
      tipoMovimiento: [this.bien?.tipoMovimiento || ''],
      idCategoria: [this.bien?.idCategoria || null],
      descripcion: [{ value: this.bien?.descripcion || '', disabled: !this.bien?.descripcion }],
      imagen: [this._RecepcionBiensrvice.getImagenCompleta(this.bien?.imagen) || ''],
      idAlmacen: [almacen],
    });
    console.log('datos:', this.bien);

    setTimeout(() => {
      this.formularioEditar.markAsPristine();
      this.formularioEditar.markAsUntouched();
    });

    this.cargarCategorias();
  }

  ///configuracion fecha

ngAfterViewInit(): void {
  // Tomamos el valor del formControl
  const fechaFormValue = this.formularioEditar.get('fecha')?.value;
  let fechaInicial: Date = new Date();

  if (fechaFormValue) {
    // parseamos "DD/MM/YYYY hh:mm AM/PM"
    const match = fechaFormValue.match(/^(\d{2})\/(\d{2})\/(\d{4}) (\d{1,2}):(\d{2})\s?(AM|PM)$/i);
    if (match) {
      let [, dia, mes, anio, horaStr, minutosStr, ampm] = match;
      let hora = parseInt(horaStr, 10);
      const minutos = parseInt(minutosStr, 10);

      if (ampm.toUpperCase() === 'PM' && hora < 12) hora += 12;
      if (ampm.toUpperCase() === 'AM' && hora === 12) hora = 0;

      fechaInicial = new Date(+anio, +mes - 1, +dia, hora, minutos);
    }
  }

  // 🔹 PatchValue para mostrar fecha + hora + AM/PM del bien
  this.formularioEditar.patchValue({
    fecha: this.formatDDMMYYYYHHMM(fechaInicial)
  });

  this.fpInstance = flatpickr(this.fechaInput.nativeElement, {
    allowInput: true,
    static: true,
    dateFormat: 'd/m/Y', // solo fecha en el calendario
    locale: Spanish,
    defaultDate: fechaInicial,

    onChange: (selectedDates: Date[]) => {
      if (selectedDates.length > 0) {
        const ahora = new Date(); // hora actual
        this.fechaActual = new Date(
          selectedDates[0].getFullYear(),
          selectedDates[0].getMonth(),
          selectedDates[0].getDate(),
          ahora.getHours(),
          ahora.getMinutes(),
          ahora.getSeconds()
        );

        this.formularioEditar.patchValue({
          fecha: this.formatDDMMYYYYHHMM(this.fechaActual)
        });
        this.cdr.detectChanges();
      }
    },

    onMonthChange: () => this.actualizarInputParcial(),
    onYearChange: () => this.actualizarInputParcial(),
  });
}




  /**
   * Actualiza el input cuando se cambia solo mes o año
   */
  private actualizarInputParcial(): void {
    if (!this.fpInstance) return;

    const day = this.fechaActual.getDate(); // mantenemos día actual
    this.fechaActual = new Date(this.fpInstance.currentYear, this.fpInstance.currentMonth, day);

    this.formularioEditar.patchValue({ fecha: this.formatDDMMYYYYHHMM(this.fechaActual) });
    this.cdr.detectChanges();
  }

  formatDDMMYYYYHHMM(fecha: string | Date): string {
    if (!fecha) return '';

    const d = new Date(fecha);
    const dia = String(d.getDate()).padStart(2, '0');
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const anio = d.getFullYear();

    let hora = d.getHours();
    const minutos = String(d.getMinutes()).padStart(2, '0');

    const ampm = hora >= 12 ? 'PM' : 'AM';
    hora = hora % 12;
    if (hora === 0) hora = 12; // para que las 0 horas sean 12
    const horaStr = String(hora).padStart(2, '0');

    return `${dia}/${mes}/${anio} ${horaStr}:${minutos} ${ampm}`;
  }

  abrirCalendario(): void {
    this.fpInstance.open();
  }

  

  //////carag categorias

  cargarCategorias(): void {
    this._categoriasservice.getList().subscribe({
      next: (res) => {
        this.listaCategorias = res;

        // Asignar directamente el idCategoria del bien
        if (this.bien.idCategoria) {
          this.formularioEditar.patchValue({ idCategoria: this.bien.idCategoria });
        } else if (this.bien.categoriaNombre) {
          // Buscar por nombre si no hay id
          const cat = this.listaCategorias.find(
            (c) => c.nombre.trim().toLowerCase() === this.bien.categoriaNombre.trim().toLowerCase(),
          );
          if (cat) this.formularioEditar.patchValue({ idCategoria: cat.idCategoria }); // 🔹 idCategoria
        }
      },
      error: (err) => console.error('Error al cargar categorías', err),
    });
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this._mensajeService.error('Solo se permiten archivos de imagen');
      return;
    }

    this.archivoSeleccionado = file; // ✅ archivo listo para subir
    console.log('Imagen seleccionada:', file);

    // Base64 para vista previa
    const reader = new FileReader();
    reader.onload = () => {
      this.formularioEditar.patchValue({ imagen: reader.result as string });
      this.formularioEditar.markAsDirty(); // activa botón Guardar
      this.cdr.detectChanges(); // fuerza actualización de la vista
    };
    reader.readAsDataURL(file);
  }

  toggleDescripcion(event: any): void {
    const checked = event.target.checked;
    if (checked) {
      this.formularioEditar.get('descripcion')?.enable();
    } else {
      this.formularioEditar.get('descripcion')?.disable();
    }
  }
  onCategoriaChange(event: any): void {
    const id = +event.target.value;
    this.formularioEditar.patchValue({ idCategoria: id });
  }

  // Cierra el modal sin guardar
  cerrar() {
    this.activeModal.dismiss();
  }

  // Captura archivo de imagen
  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.archivoSeleccionado = file;
    }
  }

  limpiarImagen(): void {
    this.formularioEditar.patchValue({ imagen: null });
    this.archivoSeleccionado = null;
    if (this.fileInput) this.fileInput.nativeElement.value = '';
    this.cdr.detectChanges();
  }

  formatFechaParaGuardar(fecha: string | Date): string {
    if (!fecha) return '';

    let d: Date;

    if (typeof fecha === 'string') {
      // Verificamos si viene en formato 12h "DD/MM/YYYY hh:mm AM/PM"
      const match = fecha.match(/^(\d{2})\/(\d{2})\/(\d{4}) (\d{1,2}):(\d{2})\s?(AM|PM)$/i);
      if (match) {
        let [, dia, mes, anio, hora, minutos, ampm] = match;
        let h = parseInt(hora, 10);
        const m = parseInt(minutos, 10);

        if (ampm.toUpperCase() === 'PM' && h < 12) h += 12;
        if (ampm.toUpperCase() === 'AM' && h === 12) h = 0;

        d = new Date(parseInt(anio), parseInt(mes) - 1, parseInt(dia), h, m);
      } else {
        // si no es 12h, dejamos que Date lo intente parsear
        d = new Date(fecha);
      }
    } else {
      d = fecha;
    }

    const anio = d.getFullYear();
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    const hora = String(d.getHours()).padStart(2, '0');
    const minutos = String(d.getMinutes()).padStart(2, '0');
    const segundos = String(d.getSeconds()).padStart(2, '0');
    const milisegundos = String(d.getMilliseconds()).padStart(2, '0').slice(0, 2);

    return `${anio}-${mes}-${dia}T${hora}:${minutos}:${segundos}.${milisegundos}`;
  }

  guardar(): void {
    if (this.formularioEditar.invalid) return;

    const formValues = this.formularioEditar.getRawValue();

    // Construir DTO
    const dto: UpdateRecepcionBinesDto = {
      nombre: formValues.nombre,
      marca: formValues.marca,
      codigo: formValues.codigo,
      cantidadTotal: formValues.cantidadTotal,
      unidad: formValues.unidad,
      fecha: this.formatFechaParaGuardar(formValues.fecha),
      tipoMovimiento: formValues.tipoMovimiento,
      idCategoria: formValues.idCategoria,
      idAlmacen: formValues.idAlmacen,
      descripcion: this.formularioEditar.get('descripcion')?.enabled
        ? formValues.descripcion
        : null,
      imagen: this.bien?.imagen,

      // 🔹 usar la propiedad correcta idCategoria
      categoriaNombre:
        this.listaCategorias.find((c) => c.idCategoria === formValues.idCategoria)?.nombre || '',

      precioUnitario: this.bien.precioUnitario,
      observacion: this.bien.observacion,
    };

    console.log('datos a Actualizar.......', dto);

    const actualizar = () => {
      const query = { idCategoria: dto.idCategoria ?? 0, idAlmacen: dto.idAlmacen ?? 1 };
      this._RecepcionBiensrvice.update(this.bien.id_Bienes, dto, query).subscribe({
        next: () => this.activeModal.close('guardado'),
        error: () => this._mensajeService.error('Error al actualizar bien ❌'),
      });
    };

    if (this.archivoSeleccionado) {
      // Subir nueva imagen
      this._RecepcionBiensrvice
        .uploadFoto(this.bien.id_Bienes, this.archivoSeleccionado)
        .subscribe({
          next: (urlImagen) => {
            dto.imagen = urlImagen;
            actualizar();
          },
          error: () => this._mensajeService.error('Error al subir imagen ❌'),
        });
    } else {
      // Si no hay archivo, aseguramos que lleve /uploadsBien/
      if (this.bien?.imagen && !this.bien.imagen.startsWith('/uploadsBien/')) {
        dto.imagen = `/uploadsBien/ImagenBien/${this.bien.imagen}`;
      }
      actualizar();
    }
  }

  get imagenVistaPrevia(): string | null {
    const formValue = this.formularioEditar.get('imagen')?.value;
    if (formValue) return formValue; // base64 o URL temporal
    return this.bien?.imagen ? `${this._RecepcionBiensrvice.uploadFoto}/${this.bien.imagen}` : null;
  }
}

@Component({
  selector: 'app-ModalEliminar',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './ModalEliminar.html',
})
export class ModalEliminar {
  @Input() bien!: RegistrarBienDto | any; ///tiene que ir ani cuando viene de un componente padre
  cargando: boolean = false;
  private _mensajeService = inject(MensajeService);
  private _RecepcionBiensrvice = inject(RecepcionBienesService);
  public activeModal = inject(NgbActiveModal);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit() {
    if (this.bien) {
      console.log('Bien recibido en el modal:', this.bien);

      // Verifica si bien es un objeto (no un array)
      if (Array.isArray(this.bien)) {
        console.log('Bien es un array, accediendo al primer elemento:', this.bien[0].id_Bienes);
      } else {
        console.log('Bien es un objeto:', this.bien.id_Bienes);
      }
    } else {
      console.log('El bien es undefined');
    }
  }

  eliminar() {
    // Verificar que el id_Bienes esté presente
    console.log('bien.id_Bienes:', this.bien?.id_Bienes); // Cambié a id_Bienes para que coincida con la propiedad correcta
    if (!this.bien?.id_Bienes) {
      console.error('No se encontró id_Bienes');
      return; // Si no tiene id_Bienes, no sigue con la eliminación
    }

    console.log('ID del bien a eliminar:', this.bien.id_Bienes);
    this.cargando = true;
    this._RecepcionBiensrvice.delete(this.bien.id_Bienes).subscribe({
      next: () => {
        this.cargando = false;
        this._mensajeService.exito('Bien eliminado correctamente 🗑️');
        this.activeModal.close('eliminado');
      },
      error: (err) => {
        this.cargando = false;
        console.error('Error al eliminar bien', err);
        this._mensajeService.error('No se pudo eliminar ❌');
      },
    });
  }

  cancelar() {
    this.activeModal.dismiss('cancelado');
  }
}
