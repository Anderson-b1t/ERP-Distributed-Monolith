import {
  Component,
  ElementRef,
  QueryList,
  ViewChild,
  ViewChildren,
  inject,
  AfterViewInit,
  ChangeDetectorRef,
  HostListener,
} from '@angular/core';
import { CommonModule, AsyncPipe, DatePipe, JsonPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  NgbDatepickerI18n,
  NgbDatepickerModule,
  NgbDateStruct,
  NgbDropdownModule,
  NgbHighlight,
  NgbModal,
  NgbPaginationModule,
} from '@ng-bootstrap/ng-bootstrap';
import { Observable, Subject, debounceTime } from 'rxjs';
import { MensajeService } from '../../services/eventos.service';
import { RecepcionBienesService } from '../../services/RecepcionBienes.service';
import { NgbdSortableHeader, SortEvent } from './sortable.directive';
import { Modalactualizarbien } from '../../pages/AreaBienes/almacen/modalactualizarbien/modalactualizarbien';
import { AsignacionBien } from '../../pages/AreaBienes/asignacionBienes/ModalAsignacionSedePrincipal/asignacion-bien';
import { ModalEditar, ModalEliminar } from '../../pages/AreaBienes/acciones/acciones';
import { RecepcionBinesDto } from '../../Dto/RecepcionBinesDto';
import { StockService } from '../../services/stock.service';

import { JsonDatePipe } from './json-date.pipe';

import { CalendarioService } from '../../services/calendario.service'; // Ruta correcta del servicio
import { StockDto } from '../../Dto/StockDto';
import { ModalBajoStock } from '../../pages/AreaBienes/ModalBajoStock';
import { HttpClient } from '@angular/common/http';
import { NgZone } from '@angular/core';
@Component({
  selector: 'app-tabla-recepcion-bienes',
  templateUrl: './tablaRegistrobien.html',
  styleUrls: ['./tablaRegistrobien.css'],

  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    AsyncPipe,
    NgbHighlight,
    NgbdSortableHeader,
    NgbPaginationModule,
    NgbDropdownModule,
    NgbDatepickerModule,
  ],
  providers: [DatePipe, { provide: NgbDatepickerI18n, useClass: CalendarioService }],
})
export class TablaRegistrobienComponent implements AfterViewInit {
  @ViewChild('fileInputPreview') fileInputPreview!: ElementRef<HTMLInputElement>;

  @ViewChild('dpInicio', { static: false }) dpInicio!: ElementRef<HTMLInputElement>;
  @ViewChild('dpFin', { static: false }) dpFin!: ElementRef<HTMLInputElement>;

  lotesDisponibles: { idLote: string; nombre: string }[] = [];
  loteSeleccionado: string | null = null;

  formattedDate!: string;

  searchSubject = new Subject<string>();

  bienSeleccionado: RecepcionBinesDto | null = null;
  private http = inject(HttpClient);
  imagenSeleccionada: string | null = null;
  stockBajo: RecepcionBinesDto[] = [];

  archivoSeleccionado: File | null = null;

  mostrarSelect = false;
  // Inyecciones
  public serviceRecepcion = inject(RecepcionBienesService);
  private _mensajeService = inject(MensajeService);
  private modalService = inject(NgbModal);
  private _StockServicio = inject(StockService);

  ///selecion shilf
  shiftPressed = false;
  ultimoIndexSeleccionado: number | null = null;
  bienesSeleccionados: RecepcionBinesDto[] = [];
  bienesPaginaActual: RecepcionBinesDto[] = [];

  // Observables
  bienes$ = this.serviceRecepcion.registros$;
  total$ = this.serviceRecepcion.total$;
  loading$ = this.serviceRecepcion.loading$;

  @ViewChildren(NgbdSortableHeader) headers!: QueryList<NgbdSortableHeader>;
  @ViewChild('datepicker', { static: false }) datepicker?: ElementRef;
//////detector shilf
  @HostListener('window:keydown', ['$event'])
  handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Shift') this.shiftPressed = true;
  }

  @HostListener('window:keyup', ['$event'])
  handleKeyUp(event: KeyboardEvent) {
    if (event.key === 'Shift') this.shiftPressed = false;
  }

  fechaInicio: NgbDateStruct | null = null;
  fechaFin: NgbDateStruct | null = null;

  lotes: string[] = [];

  constructor(
    private cdr: ChangeDetectorRef,
    private datePipe: DatePipe,
    private ngZone: NgZone,
  ) {}

  ngOnInit() {
    this.bienes$.subscribe((bienes) => {
      console.log('Datos de bienes:', bienes);
      this.bienesPaginaActual = bienes;
    });

    this.searchSubject.pipe(debounceTime(300)).subscribe((term) => {
      this.serviceRecepcion.page = 1;
      this.serviceRecepcion.searchTerm = term;
      this.cargarDatos();
    });
    this.bienes$.subscribe((bienes) => {
      console.log('Datos de bienes:', bienes); // Verifica la estructura completa de los bienes
    });

    this.serviceRecepcion.refrescarTabla$.subscribe(() => {
      this.cargarDatos(); // Este método obtiene los registros paginados
    });

    this.serviceRecepcion.refrescarTa$.subscribe(() => {
      this.cargarDatos();
    });

    // Suscripción a lotes
    this.serviceRecepcion.lotesDisponibles$.subscribe(
      (lotes: { idLote: string; nombre: string }[]) => {
        this.lotesDisponibles = [...lotes]; // ahora son objetos completos
        this.cdr.detectChanges();
      },
    );

    this.serviceRecepcion.nuevoLote$.subscribe((lote) => {
      this.activarBotonRevertir(lote);
    });
    this.cargarDatos();
  }

  onSearchChange(term: string) {
    this.searchSubject.next(term);
  }

  cambiarPageSize(pageSize: number) {
    this.serviceRecepcion.pageSize = pageSize;
    this.serviceRecepcion.page = 1;
    this.cargarDatos();
  }

  onSort({ column, direction }: SortEvent) {
    this.headers.forEach((header) => {
      if (header.sortable !== column) header.direction = '';
    });
    this.serviceRecepcion.sortColumn = column;
    this.serviceRecepcion.sortDirection = direction;
    this.cargarDatos();
  }

  trackByBien(index: number, bien: RecepcionBinesDto) {
    return bien.id_Bienes;
  }

  cargarDatos() {
    this.serviceRecepcion.getRegistrosPaginados().subscribe();
  }

  ////aca seleciono

  seleccionarBien(bien: RecepcionBinesDto) {
    this.bienSeleccionado = this.bienSeleccionado?.id_Bienes === bien.id_Bienes ? null : bien;

    console.log('el ide del bien selecionado es:' + bien.id_Bienes);
  }

  hoverSeleccionConShift(bien: RecepcionBinesDto, index: number) {
  if (!this.shiftPressed || this.ultimoIndexSeleccionado === null) return;

  const start = Math.min(this.ultimoIndexSeleccionado, index);
  const end = Math.max(this.ultimoIndexSeleccionado, index);

  const rango = this.bienesPaginaActual.slice(start, end + 1);

  // Selecciona todos los del rango
  rango.forEach(b => {
    if (!this.isBienSeleccionado(b)) this.bienesSeleccionados.push(b);
  });
}

  ///////////////////////////////////

  agregarStock() {
    if (!this.bienSeleccionado) {
      this._mensajeService.info('Seleccione un bien antes de actualizar stock');
      return;
    }

    // 1️⃣ Consultamos si ya existe stock para el bien
    this._StockServicio.getByBienId(this.bienSeleccionado.id_Bienes).subscribe({
      next: (resp: any) => {
        if (!resp || resp.success === false) {
          // Stock no existe → creamos automáticamente
          const nuevoStock: StockDto = {
            id_Stock: 0,
            Id_Bienes: this.bienSeleccionado?.id_Bienes,
            Id_Almacen: this.bienSeleccionado?.idAlmacen ?? 1,
            Cantidad: 0,
            Fecha: new Date().toISOString(),
            Tipo_movimiento: 'Ingreso Stock',
          };

          console.log('Creando nuevo stock con datos:', nuevoStock);

          this._StockServicio.createStock(nuevoStock).subscribe({
            next: (creado: any) => {
              // Actualizamos cantidad en tabla de RecepcionBienes
              this.bienSeleccionado!.cantidadTotal = creado.Cantidad ?? 0;

              // Recargamos la tabla usando el servicio principal
              this.serviceRecepcion.getRegistrosPaginados().subscribe(() => {
                // Abrimos modal con el stock recién creado
                const stockCreado: StockDto = {
                  id_Stock: creado.id_Stock ?? creado,
                  Id_Bienes: nuevoStock.Id_Bienes,
                  Id_Almacen: nuevoStock.Id_Almacen,
                  Cantidad: nuevoStock.Cantidad,
                  Fecha: nuevoStock.Fecha,
                  Tipo_movimiento: nuevoStock.Tipo_movimiento,
                };
                this.abrirModalStock(stockCreado);
              });
            },
            error: (err) => {
              console.error('Error al crear stock:', err);
              this._mensajeService.error('No se pudo crear el stock inicial ❌');
            },
          });
        } else {
          // Stock existe → abrimos modal directamente
          console.log('Stock existente encontrado:', resp);
          this.abrirModalStock(resp);
        }
      },
      error: (err) => {
        console.error('Error al consultar stock:', err);
        this._mensajeService.error('Error al consultar stock ❌');
      },
    });
  }

  // Modal para actualizar stock
  abrirModalStock(stock: StockDto) {
    const modalRef = this.modalService.open(Modalactualizarbien, {
      size: 'md',
      backdrop: 'static',
    });

    modalRef.componentInstance.bien = stock;

    modalRef.result.then(
      (dto: StockDto) => {
        if (!dto) return;

        console.log('DTO recibido del modal:', dto);

        // Actualizamos stock en backend
        this._StockServicio.updateStock(dto.id_Stock, dto).subscribe({
          next: (actualizado) => {
            // Refrescamos la tabla de la tabla principal
            this.serviceRecepcion.getRegistrosPaginados().subscribe(() => {
              this.bienSeleccionado!.cantidadTotal = actualizado.Cantidad ?? 0;
              this.cdr.detectChanges();
              this.serviceRecepcion.getStockBajo();
              this._mensajeService.exito('Stock actualizado correctamente ✅');
            });
          },
          error: (err) => {
            console.error('Error al actualizar stock:', err);
            this._mensajeService.error('No se pudo actualizar el stock ❌');
          },
        });
      },
      () => this._mensajeService.info('No se realizaron cambios en el stock'),
    );
  }

  /////////////////////////////
 AsignarBien() {
  if (!this.bienSeleccionado) {
    this._mensajeService.info('Seleccione un bien para asignar');
    return;
  }

  const modalRef = this.modalService.open(AsignacionBien, { size: 'lg', backdrop: 'static' });

  // 👉 aquí mandas el bien seleccionado al modal
  modalRef.componentInstance.bienEncontrado = this.bienSeleccionado;

  modalRef.result.then(
    (asignacion) => {
      if (asignacion) {
        this.bienSeleccionado!.cantidadTotal =
          (this.bienSeleccionado!.cantidadTotal ?? 0) - asignacion.cantidadEntregada;
           this.cargarDatos();
      }
    },
    () => this._mensajeService.info('Asignación cancelada'),
  );
}

  AbrirEditar(bien: RecepcionBinesDto) {
    const modalRef = this.modalService.open(ModalEditar, {
      size: 'md',
      backdrop: 'static',
      keyboard: false,
    });

    modalRef.componentInstance.bien = { ...bien, imagen: bien.imagen || null };

    modalRef.result.then((resultado) => {
      if (resultado === 'guardado') {
        this.cargarDatos(); // 🔹 Refresca la tabla después de guardar
        this.serviceRecepcion.getStockBajo();
      }
    });
  }

  AbrirEliminar(bien: RecepcionBinesDto) {
    const modalRef = this.modalService.open(ModalEliminar, { size: 'md', backdrop: 'static' });
    modalRef.componentInstance.bien = bien;

    modalRef.result.then((resultado) => {
      if (resultado === 'eliminado') {
        this.cargarDatos(); // 👈 refresca tabla después de eliminar
      }
    });
  }

  ////abrir prviw
  abrirPreview(imagen: string) {
    this.imagenSeleccionada = imagen;
    this.cdr.detectChanges();
  }

  cerrarPreview() {
    this.imagenSeleccionada = null;
  }

  /////////////////
  ngAfterViewInit() {
    // Formatea las fechas si ya existen al iniciar
    this.formatearFechasInputs();
  }

  formatDatePipe(date: NgbDateStruct | null): string {
    if (!date) return '';
    const jsDate = new Date(date.year, date.month - 1, date.day);
    return this.datePipe.transform(jsDate, 'dd/MM/yyyy') || '';
  }

  private formatearFechasInputs() {
    if (this.fechaInicio && this.dpInicio) {
      this.dpInicio.nativeElement.value = this.formatDate(this.fechaInicio);
    }
    if (this.fechaFin && this.dpFin) {
      this.dpFin.nativeElement.value = this.formatDate(this.fechaFin);
    }
  }

  // En tu componente
  formatDate(date: NgbDateStruct | Date | string | null): string {
    if (!date) return '';

    // Si es string, convertir a Date
    if (typeof date === 'string') {
      date = new Date(date);
    }

    // Si es NgbDateStruct
    if ('day' in date && 'month' in date && 'year' in date) {
      const day = String(date.day).padStart(2, '0');
      const month = String(date.month).padStart(2, '0');
      return `${day}/${month}/${date.year}`;
    }

    // Si es Date
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  formatNgbDate(date: NgbDateStruct | null): string {
    if (!date) return '';
    const day = String(date.day).padStart(2, '0');
    const month = String(date.month).padStart(2, '0');
    return `${day}/${month}/${date.year}`;
  }

  // Método para actualizar las fechas seleccionadas
  onDateRangeChange() {
    console.log('Fecha inicio:', this.fechaInicio, 'Fecha fin:', this.fechaFin);

    // Detectamos si al menos un input tiene fecha
    const hayFechaInicio = !!this.fechaInicio;
    const hayFechaFin = !!this.fechaFin;

    if (!hayFechaInicio && !hayFechaFin) {
      // Ambos vacíos → recargamos todos los registros
      console.log('Ambas fechas borradas → recargando tabla completa');
      this.serviceRecepcion.fechaInicio = null;
      this.serviceRecepcion.fechaFin = null;
      this.serviceRecepcion.page = 1;
      this.cargarDatos();
      return;
    }

    // Si solo uno de los campos está vacío, usamos la fecha que hay
    // o dejamos null para que el backend ignore ese filtro
    this.serviceRecepcion.fechaInicio = hayFechaInicio ? this.fechaInicio : null;
    this.serviceRecepcion.fechaFin = hayFechaFin ? this.fechaFin : null;

    this.serviceRecepcion.page = 1;
    this.cargarDatos();
  }

  onInputClear() {
    // Si ambos campos están vacíos, recarga la tabla completa
    if (!this.fechaInicio && !this.fechaFin) {
      this.serviceRecepcion.fechaInicio = null;
      this.serviceRecepcion.fechaFin = null;
      this.serviceRecepcion.page = 1;
      this.cargarDatos();
    }
  }

  // Para resaltar las fechas en el calendario
  isDateInRange(date: NgbDateStruct): boolean {
    if (!this.fechaInicio || !this.fechaFin) return false;

    const startDate = new Date(
      this.fechaInicio.year,
      this.fechaInicio.month - 1,
      this.fechaInicio.day,
    );
    const endDate = new Date(this.fechaFin.year, this.fechaFin.month - 1, this.fechaFin.day);
    const currentDate = new Date(date.year, date.month - 1, date.day);

    return currentDate >= startDate && currentDate <= endDate;
  }

  // Método que carga los datos

  ///////////////////////////////////

  abrirModalBajoStock() {
    const modalRef = this.modalService.open(ModalBajoStock, { size: 'lg', backdrop: 'static' });
    modalRef.componentInstance.bienesBajoStock = this.stockBajo;

    modalRef.result.then(
      (dto: StockDto) => {
        if (!dto) return;

        // Actualiza la fila correspondiente en la tabla
        const listaActualizada = this.serviceRecepcion._registros
          .getValue()
          .map((b) => (b.id_Bienes === dto.Id_Bienes ? { ...b, cantidadTotal: dto.Cantidad } : b));
        this.serviceRecepcion._registros.next([...listaActualizada]);

        // Actualizar stock bajo si lo necesitas
        this.serviceRecepcion.getStockBajo();

        // Forzar refresco de Angular
        this.cdr.detectChanges();
      },
      () => {
        // Se ejecuta si el modal se cierra sin cambios
        console.log('Modal cerrado sin cambios');
      },
    );
  }

  eliminarBien(bien: any) {
    if (!bien?.id_Bienes) return;

    this.serviceRecepcion.delete(bien.id_Bienes).subscribe({
      next: () => {
        // ✅ el servicio ya actualiza la lista y lanza mensaje de éxito
        console.log(`Bien eliminado: ${bien.nombre}`);
      },
      error: (err) => {
        console.error('Error eliminando bien:', err);
        // ❌ el servicio ya muestra el mensaje de error, aquí solo log
      },
    });
  }

  ////evento drag
  draggedBien: any = null;
  draggingBien = false;
  hoverTrashBien = false;

  onDragStartBien(bien: any, event: DragEvent) {
    console.log('Arrastrando bien:', bien);
    this.draggedBien = bien;
    this.draggingBien = true;

    if (event.dataTransfer) {
      // Si el bien arrastrado está dentro de la selección, transferimos TODOS los ids seleccionados.
      const seleccionIds = this.isBienSeleccionado(bien)
        ? this.bienesSeleccionados.map((b) => b.id_Bienes)
        : [bien.id_Bienes];

      event.dataTransfer.setData('application/json', JSON.stringify({ ids: seleccionIds }));
      // opcional: efecto de ghost
      try {
        event.dataTransfer.setDragImage(event.target as Element, 0, 0);
      } catch {}
    }
  }

  isShaking = false;

  onDropTrashBien(event: DragEvent) {
    event.preventDefault();
    this.hoverTrashBien = false;

    let idsToDelete: number[] = [];

    if (event.dataTransfer) {
      const data = event.dataTransfer.getData('application/json');
      if (data) {
        try {
          const parsed = JSON.parse(data);
          if (parsed?.ids && Array.isArray(parsed.ids)) {
            idsToDelete = parsed.ids;
          }
        } catch (e) {
          console.warn('No se pudo parsear dataTransfer:', e);
        }
      }
    }

    // fallback: si no hay dataTransfer válido, usamos draggedBien
    if ((!idsToDelete || idsToDelete.length === 0) && this.draggedBien?.id_Bienes) {
      idsToDelete = [this.draggedBien.id_Bienes];
    }

    if (idsToDelete.length > 0) {
      //  aquí llamas a tu servicio de eliminación múltiple
      this.serviceRecepcion.deleteMultiple(idsToDelete).subscribe({
        next: () => {
          // limpiamos los seleccionados eliminados
          this.bienesSeleccionados = this.bienesSeleccionados.filter(
            (b) => !idsToDelete.includes(b.id_Bienes),
          );

          this.cargarDatos();
          this._mensajeService.exito(`Se eliminaron ${idsToDelete.length} bienes ✅`);
        },
        error: (err) => {
          console.error('Error eliminando:', err);
          this._mensajeService.error('Error eliminando ❌');
        },
      });
    } else {
      this._mensajeService.error('No se pudo determinar qué eliminar');
    }

    // reset estados de drag
    this.draggedBien = null;
    this.draggingBien = false;

    // efecto shake
    this.isShaking = true;
    setTimeout(() => (this.isShaking = false), 400);
  }

  onDragOverTrashBien(event: DragEvent) {
    event.preventDefault();
    this.hoverTrashBien = true;
  }

  onDragEndBien() {
    this.draggedBien = null;
    this.draggingBien = false;
    this.hoverTrashBien = false;
  }

  // Abre el input de archivo oculto
  triggerFileInputPreview() {
    this.fileInputPreview.nativeElement.click();
  }

  //////Busqueda internet

  urlImagen: string = '';

  cargarImagenDesdeURL() {
    const codigo = this.urlImagen?.trim();

    if (!codigo) {
      this._mensajeService.error('Debe ingresar un código o referencia de imagen ❌');
      return;
    }

    console.log('🔎 Buscando en backend con código:', codigo);

    this.serviceRecepcion.getImagenPorCodigo(codigo).subscribe({
      next: (url: string) => {
        if (url) {
          console.log('✅ Imagen encontrada en backend:', url);
          this.imagenSeleccionada = url; // backend devuelve la URL completa
        } else {
          console.warn('⚠️ No encontrada en backend, probando Google...');
          this.buscarEnGoogle(codigo);
        }
        this.urlImagen = ''; // limpiar input
      },
      error: (err) => {
        console.warn('⚠️ Error en backend, probando Google...', err);
        this.buscarEnGoogle(codigo);
      },
    });
  }

  private buscarEnGoogle(query: string) {
    console.log('🌍 Buscando en Google con query:', query);
    this.serviceRecepcion.buscarImagenGoogle(query).subscribe({
      next: (urlGoogle: string) => {
        if (urlGoogle) {
          console.log('🌍 Imagen encontrada en Google:', urlGoogle);

          this.imagenSeleccionada = urlGoogle;
          this.setNuevaImagenDesdeUrl(urlGoogle);
        } else {
          this._mensajeService.error('No se encontró imagen ni en backend ni en Google ❌');
        }
        this.urlImagen = '';
      },
      error: (err) => {
        console.error('❌ Error en búsqueda Google:', err);
        this._mensajeService.error('Error al buscar imagen en Google ❌');
      },
    });
  }

  ///////guardar imagen busqueda url o codigo
  guardarImagen(idBienes: number) {
    if (!idBienes) return;

    // Caso 1: usuario seleccionó una imagen local
    if (this.nuevaImagenFile) {
      this.serviceRecepcion.uploadFoto(idBienes, this.nuevaImagenFile).subscribe({
        next: (url) => {
          this._mensajeService.exito('Se guardo con exito la imagen');
          console.log('Imagen subida desde archivo:', url);
          this.imagenSeleccionada = url;
          this.nuevaImagenFile = null; // limpiar
          this.cerrarPreview();

          this.serviceRecepcion.getRegistrosPaginados().subscribe(() => {
            this.cdr.detectChanges();
          });
        },
        error: (err) => {
          console.error('Error al subir archivo:', err);
          this._mensajeService.error('eror al subir la imagen');
        },
      });
    }
    // Caso 2: viene de Google o URL externa
    else if (this.urlImagen) {
      this.serviceRecepcion.guardarImagenDesdeUrl(idBienes, this.urlImagen).subscribe({
        next: (url) => {
          console.log('Imagen guardada desde URL:', url);
          this._mensajeService.exito('Se guardo con exito la imagen');
          this.imagenSeleccionada = url;
          this.urlImagen = '';
          this.cerrarPreview();
        },
        error: (err) => {
          console.error('Error al guardar desde URL:', err);
          this._mensajeService.error('eror al subir la imagen');
        },
      });
    }
  }

  /////evento activacion btn cuando cargaimagen

  nuevaImagenFile: File | null = null;

  private async setNuevaImagenDesdeUrl(url: string) {
    const response = await fetch(url);
    const blob = await response.blob();

    // Crear un archivo en memoria con el blob
    const file = new File([blob], 'imagen-descargada.jpg', { type: blob.type });

    this.nuevaImagenFile = file; // ✅ Esto activará el botón
    this.imagenSeleccionada = url; // Para mostrarla en el modal
  }

  onNuevaImagenSeleccionada(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    // Validación: solo imágenes
    if (!file.type.startsWith('image/')) {
      this._mensajeService.error('Solo se permiten archivos de imagen');
      return;
    }

    // Leer imagen para mostrar preview
    const reader = new FileReader();
    reader.onload = () => {
      this.imagenSeleccionada = reader.result as string; // Preview
      if (this.bienSeleccionado) {
        this.bienSeleccionado.imagen = reader.result as string; // Actualiza bien
      }
    };
    reader.readAsDataURL(file);
  }

  // Limpia la imagen seleccionada
  limpiarPreview() {
    this.imagenSeleccionada = null;
    if (this.fileInputPreview) this.fileInputPreview.nativeElement.value = '';
  }

  ///////imagen preview zoom & arrastre
  zoomLevel = 1;
  position = { x: 0, y: 0 };
  dragging = false;
  startDrag = { x: 0, y: 0 };

  onWheelPreview(event: WheelEvent) {
    event.preventDefault();
    if (event.deltaY < 0) {
      this.zoomLevel += 0.1; // acercar
    } else {
      this.zoomLevel = Math.max(1, this.zoomLevel - 0.1); // alejar, mínimo 1x
    }
  }

  // Cuando empieza a arrastrar
  onMouseDown(event: MouseEvent) {
    this.dragging = true;
    this.startDrag = {
      x: event.clientX - this.position.x,
      y: event.clientY - this.position.y,
    };
  }

  // Cuando mueve el mouse
  onMouseMove(event: MouseEvent) {
    if (!this.dragging) return;
    this.position.x = event.clientX - this.startDrag.x;
    this.position.y = event.clientY - this.startDrag.y;
  }

  // Cuando suelta el mouse
  onMouseUp() {
    this.dragging = false;
  }

  // Verifica si un bien está seleccionado
  isBienSeleccionado(bien: RecepcionBinesDto): boolean {
    return this.bienesSeleccionados.some((sel) => sel.id_Bienes === bien.id_Bienes);
  }

  // selecciona/desselecciona individual (usado por checkbox normal)
  toggleSeleccion(bien: RecepcionBinesDto, event: Event | MouseEvent) {
    const input = event.target as HTMLInputElement;
    const checked = !!input.checked;

    if (checked) {
      // evitar duplicados
      if (!this.isBienSeleccionado(bien)) this.bienesSeleccionados.push(bien);
    } else {
      this.bienesSeleccionados = this.bienesSeleccionados.filter(
        (b) => b.id_Bienes !== bien.id_Bienes,
      );
    }
  }

  // Selección/desselección individual (checkbox normal) con Shift
  toggleSeleccionConShift(bien: RecepcionBinesDto, index: number, event: MouseEvent) {
    const input = event.target as HTMLInputElement;
    const checked = input.checked;

    if (checked) {
      if (event.shiftKey && this.ultimoIndexSeleccionado !== null) {
        // Selecciona rango entre último index y el actual
        const start = Math.min(this.ultimoIndexSeleccionado, index);
        const end = Math.max(this.ultimoIndexSeleccionado, index);

        const rango = this.bienesPaginaActual.slice(start, end + 1);
        rango.forEach((b) => {
          if (!this.isBienSeleccionado(b)) this.bienesSeleccionados.push(b);
        });
      } else {
        // Selección individual
        if (!this.isBienSeleccionado(bien)) this.bienesSeleccionados.push(bien);
      }
      this.ultimoIndexSeleccionado = index;
    } else {
      // Deselección
      this.bienesSeleccionados = this.bienesSeleccionados.filter(
        (sel) => sel.id_Bienes !== bien.id_Bienes,
      );
      this.ultimoIndexSeleccionado = index;
    }
  }

  // Selecciona/deselecciona todos los visibles
  toggleSeleccionTodos(event: Event) {
    const input = event.target as HTMLInputElement;
    const checked = input.checked;

    if (checked) {
      this.bienesPaginaActual.forEach((bien) => {
        if (!this.isBienSeleccionado(bien)) {
          this.bienesSeleccionados.push(bien);
        }
      });
    } else {
      this.bienesSeleccionados = this.bienesSeleccionados.filter(
        (bien) => !this.bienesPaginaActual.some((b) => b.id_Bienes === bien.id_Bienes),
      );
    }
  }

  // Saber si todos los visibles están seleccionados (para checkbox del header)
  isTodosSeleccionados(): boolean {
    if (!this.bienesPaginaActual || this.bienesPaginaActual.length === 0) return false;

    return this.bienesPaginaActual.every((bien) =>
      this.bienesSeleccionados.some((sel) => sel.id_Bienes === bien.id_Bienes),
    );
  }

  /////////eliminar

  eliminarSeleccionados() {
    if (this.bienesSeleccionados.length === 0) {
      this._mensajeService.info('Seleccione al menos un bien para eliminar');
      return;
    }

    const ids = this.bienesSeleccionados.map((b) => b.id_Bienes);

    this.serviceRecepcion.deleteMultiple(ids).subscribe({
      next: () => {
        this._mensajeService.exito('Bienes eliminados correctamente ✅');
        this.bienesSeleccionados = [];
        this.cargarDatos();
      },
      error: (err) => {
        console.error('Error eliminando en bloque:', err);
        this._mensajeService.error('Error eliminando en bloque ❌');
      },
    });
  }

  onLoteChange(event: Event) {
    const selectElement = event.target as HTMLSelectElement; // Cast seguro
    const idLote = selectElement.value;

    const lote = this.lotesDisponibles.find((l) => l.idLote === idLote);
    if (lote) {
      this.loteSeleccionado = lote.idLote;
      console.log('Lote seleccionado:', lote); // Muestra idLote y nombre
    }
    this.cdr.detectChanges();
  }

  activarBotonRevertir(nuevoLote: { idLote: string; nombre: string }) {
    console.log('[TablaRegistrobien] Lote recibido para activar botón:', nuevoLote);

    // Evitamos duplicados
    if (!this.lotesDisponibles.some((l) => l.idLote === nuevoLote.idLote)) {
      this.lotesDisponibles.push(nuevoLote);
    }

    // Angular necesita que esto se haga dentro de NgZone para detectar cambios
    this.ngZone.run(() => {
      this.loteSeleccionado = nuevoLote.idLote;
      this.cdr.detectChanges(); // fuerza refresco de la vista
    });
  }

  RevertirCambios(loteId: string) {
    console.log('el idlote es:', loteId);
    this.serviceRecepcion.RevertirCambios(loteId).subscribe({
      next: () => {
        // Mensaje de éxito
        this._mensajeService.exito(`Se revirtieron los cambios del lote ${loteId} ✅`);

        // Forzamos recarga completa de la página
        window.location.reload();
      },
      error: (err) => {
        console.error('Error al revertir lote:', err);
        this._mensajeService.error('No se pudo revertir el lote ❌');
      },
    });
  }
}
