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
  Output,
  EventEmitter,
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
import { Observable, Subject, debounceTime, tap } from 'rxjs';
import { MensajeService } from '../../../services/eventos.service';
import { RecepcionBienesService } from '../../../services/RecepcionBienes.service';
import { NgbdSortableHeader, SortEvent } from './sortable.directive';
import { Modalactualizarbien } from '../../../pages/AreaBienes/almacen/modalactualizarbien/modalactualizarbien';
import { AsignacionBien } from '../../../pages/AreaBienes/asignacionBienes/ModalAsignacionSedePrincipal/asignacion-bien';
import { ModalEditar, ModalEliminar } from '../../../pages/AreaBienes/acciones/acciones';
import { CreateRecepcionBinesDto, RecepcionBinesDto } from '../../../Dto/RecepcionBinesDto';
import { StockService } from '../../../services/stock.service';

import { JsonDatePipe } from './json-date.pipe';

import { CalendarioService } from '../../../services/calendario.service'; // Ruta correcta del servicio
import { StockDto } from '../../../Dto/StockDto';
import { ModalBajoStock } from '../../../pages/AreaBienes/ModalBajoStock';
import { HttpClient } from '@angular/common/http';
import { NgZone } from '@angular/core';
import { ModalCampamentosAsignacion } from '../../../pages/AreaBienes/asignacionBienes/ModalCampamentos/modalCampamentos';

import {
  CreateControlStockCategoriaDto,
  UpdateControlStockCategoriaDto,
} from '../../../Dto/ControlStockCategoriaDto';

import { UsuariosDto } from '@/src/app/features/Aut/Dto/UsuariosDto';
import { CategoriaBienDto } from '../../../Dto/CategoriaBienDto';
import { CategoriaService } from '../../../services/categoriaBien.service';
import { AuthService } from '@/src/app/features/Aut/services/Auth.service';
import { ControlStockCategoriaService } from '../../../services/ControlStockCategoria.service';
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
  @ViewChild('dpInicio', { static: false }) dpInicio!: any;
  @ViewChild('dpFin', { static: false }) dpFin!: any;

  lotesDisponibles: { idLote: string; nombre: string }[] = [];
  loteSeleccionado: string | null = null;

  formattedDate!: string;

  searchSubject = new Subject<string>();

  bienSeleccionado: RecepcionBinesDto | null = null;
  private http = inject(HttpClient);
  imagenSeleccionada: string | null = null;
  stockBajo: RecepcionBinesDto[] = [];

  mostrarSelect = false;
  // Inyecciones
  public serviceRecepcion = inject(RecepcionBienesService);
  private _mensajeService = inject(MensajeService);
  private modalService = inject(NgbModal);
  private _StockServicio = inject(StockService);

  /////configurar filtro
  idAlmacen!: number | null;
  idUsuario!: UsuariosDto;
  categorias: CategoriaBienDto[] = [];
  configuracionActiva: boolean = true;
  categoriasSeleccionadas: number[] = []; // checkboxes seleccionados
  idAlmacenSeleccionado: number | null = null;
  stockMinimo: number | null = null;
  idControlStock: number | null = null;
  configuracion: CreateControlStockCategoriaDto = {
    idAlmacen: null,
    listaCategorias: [],
    cantidadMinima: 0,
  };

  ///selecion shilf
  shiftPressed = false;
  seleccionados: number[] = [];
  todosSeleccionados: boolean = false; // ✅ bien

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

  pageAlmacen = 1;
  pageSizeAlmacen = 5; // igual que el servicio
  totalAlmacen = 0;
  filtrarStockBajo = false;

  constructor(
    private cdr: ChangeDetectorRef,
    private datePipe: DatePipe,
    private ngZone: NgZone,
    private categoriaService: CategoriaService,
    private mensajeService: MensajeService,
    private authService: AuthService,
    private recepcionBien:RecepcionBienesService,
    private service: ControlStockCategoriaService,
  ) {}

  ngOnInit() {
    this.bienes$
      .pipe(
        tap((bienes) => {
          console.log('Datos de bienes:', bienes);
          this.bienesPaginaActual = bienes;
          this.actualizarEstadoCheckboxPadre();
        }),
      )
      .subscribe();

    // Suscripción al término de búsqueda con debounce
    this.searchSubject.pipe(debounceTime(300)).subscribe((term) => {
      this.serviceRecepcion.page = 1;
      this.serviceRecepcion.searchTerm = term;
      this.cargarDatos();
    });

    // Suscripción a refrescarTabla$
    this.serviceRecepcion.refrescarTabla$.subscribe(() => {
      this.cargarDatos();
    });

    // Suscripción a refrescarTa$ (verifica si realmente necesitas ambos)
    this.serviceRecepcion.refrescarTa$.subscribe(() => {
      this.cargarDatos();
    });

    // Suscripción a lotes disponibles
    this.serviceRecepcion.lotesDisponibles$.subscribe(
      (lotes: { idLote: string; nombre: string }[]) => {
        this.lotesDisponibles = [...lotes];
        this.cdr.detectChanges();
      },
    );

    // Suscripción a nuevo lote
    this.serviceRecepcion.nuevoLote$.subscribe((lote) => {
      this.activarBotonRevertir(lote);
    });

    //////////////////
    const estadoGuardado = localStorage.getItem('configuracionActiva');
    this.configuracionActiva = estadoGuardado !== null ? JSON.parse(estadoGuardado) : true;
    // -------------------------------------------------------------------
    // 🔹 FLUJO DE CARGA INICIAL (usuario -> idAlmacen -> config -> cargarDatos)
    // -------------------------------------------------------------------
    // Suscribirse al observable de usuario actual del AuthService
    this.authService.usuarios$.subscribe((usuario) => {
      if (!usuario) {
        console.error('No hay usuario en authService');
        return;
      }

      // Guardamos el usuario y calculamos idAlmacen
      this.idUsuario = usuario;
      this.idAlmacen =
        usuario.rol === 'Administrador' && usuario.idAlmacen == null
          ? 0
          : (this.authService.getIdAlmacen() ?? 0);

      console.log('idAlmacen calculado en componente:', this.idAlmacen);

      // 🔹 Cargar categorías
      this.categoriaService.getList().subscribe({
        next: (data) => {
          this.categorias = data;
          this.cdr.detectChanges();
        },
        error: (err) => console.error('Error cargando categorías:', err),
      });

      // 🔹 Cargar configuración y luego disparar cargarDatos()
      this.service.getUltimaPorAlmacen(this.idAlmacen).subscribe({
        next: (config) => {
          this.configuracion = {
            idAlmacen: config?.idAlmacen ?? this.idAlmacen,
            listaCategorias: config?.listaCategorias ?? [],
            cantidadMinima: config?.cantidadMinima ?? 0,
          };

          // 🔹 Solo usar valor de localStorage si existe
          if (estadoGuardado !== null) {
            this.configuracionActiva = JSON.parse(estadoGuardado);
          }

          this.cdr.detectChanges();
          this.cargarDatos();
        },
        error: () => {
          this.cargarDatos();
        },
      });
    });
  }

toggleConfigurador() {
  localStorage.setItem('configuracionActiva', JSON.stringify(this.configuracionActiva));
  this.recepcionBien.setConfiguracionActiva(this.configuracionActiva);
  this.cargarDatos();
}

  toggleCategoria(idCategoria: number) {
    if (!this.configuracion.listaCategorias) this.configuracion.listaCategorias = [];
    const index = this.configuracion.listaCategorias.indexOf(idCategoria);
    if (index > -1) this.configuracion.listaCategorias.splice(index, 1);
    else this.configuracion.listaCategorias.push(idCategoria);
  }

  guardarConfiguracion() {
    if (this.idControlStock) {
      // 🔹 Update
      const dto: UpdateControlStockCategoriaDto = {
        idAlmacen: this.configuracion.idAlmacen,
        listaCategorias: this.configuracion.listaCategorias,
        cantidadMinima: this.configuracion.cantidadMinima,
      };

      this.service.update(this.idControlStock, dto).subscribe(() => {
        this.mensajeService.exito('Configuración actualizada ✅');
      });
    } else {
      // 🔹 Create
      const dto: CreateControlStockCategoriaDto = {
        idAlmacen: this.configuracion.idAlmacen,
        listaCategorias: this.configuracion.listaCategorias,
        cantidadMinima: this.configuracion.cantidadMinima,
      };

      this.service.create(dto).subscribe((res) => {
        this.idControlStock = res.id; // guardamos el id para futuros updates
        this.mensajeService.exito('Configuración creada ✅');
      });
    }
  }

  // En tu método onCheckChange, agrega esta lógica al final:
  onCheckChange(idBien: number, event: Event) {
    const checked = (event.target as HTMLInputElement).checked;

    if (checked) {
      this.seleccionados.push(idBien);
    } else {
      this.seleccionados = this.seleccionados.filter((id) => id !== idBien);
    }

    // Si desmarcas todos, limpia la selección por clic
    if (this.seleccionados.length === 0) {
      this.bienSeleccionado = null;
    }

    // ✅ NUEVO: Actualizar estado del checkbox padre
    this.actualizarEstadoCheckboxPadre();
  }

  onToggleAll(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    this.todosSeleccionados = checked;

    if (checked) {
      // seleccionar todos
      this.seleccionados = this.bienesPaginaActual.map((b) => b.id_Bienes);
    } else {
      // deseleccionar todos
      this.seleccionados = [];
    }

    // ✅ NUEVO: Actualizar estado (aunque en este caso ya lo sabemos)
    this.actualizarEstadoCheckboxPadre();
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
    if (this.configuracionActiva && this.serviceRecepcion.filtrarStockBajo) {
      // Aplica filtros de la configuración
      this.serviceRecepcion
        .getRegistrosPaginados(
          this.configuracion.listaCategorias?.length
            ? this.configuracion.listaCategorias
            : undefined,
          this.configuracion.idAlmacen ?? 0,
          this.configuracion.cantidadMinima,
        )
        .subscribe();
    } else {
      // No filtrar, pero mantener la configuración cargada
      this.serviceRecepcion
        .getRegistrosPaginados(
          undefined, // sin categorías
          this.configuracion.idAlmacen ?? 0,
          undefined, // sin cantidad mínima
        )
        .subscribe();
    }
  }

  ////aca seleciono
  seleccionarBien(bien: RecepcionBinesDto) {
    // Si hay algún checkbox seleccionado, no permitir seleccionar fila

    // Alternar selección por clic
    if (this.bienSeleccionado?.id_Bienes === bien.id_Bienes) {
      this.bienSeleccionado = null; // Deseleccionar si ya estaba seleccionado
    } else {
      this.bienSeleccionado = bien; // Seleccionar nuevo bien
      console.log('El id del bien seleccionado es: ' + bien.id_Bienes);
    }
  }

  hoverSeleccionConShift(bien: RecepcionBinesDto, index: number) {
    if (!this.shiftPressed || this.ultimoIndexSeleccionado === null) return;

    const start = Math.min(this.ultimoIndexSeleccionado, index);
    const end = Math.max(this.ultimoIndexSeleccionado, index);

    const rango = this.bienesPaginaActual.slice(start, end + 1);

    // Selecciona todos los del rango
    rango.forEach((b) => {
      if (!this.isBienSeleccionado(b)) this.bienesSeleccionados.push(b);
    });
  }

  ///////////////////////
  puedeAgregarStock(): boolean {
    //  Solo permite agregar stock si hay UNA selección unitaria (clic en fila)
    //Y NO hay checkboxes seleccionados
    return this.bienSeleccionado !== null && this.seleccionados.length === 0;
  }

  mostrarAlertaSeleccionIncorrecta() {
    if (this.seleccionados.length > 0) {
      this._mensajeService.info(
        'Para agregar stock, debe usar selección unitaria (clic en fila), no checkboxes',
      );
    } else {
      this._mensajeService.info('Seleccione un bien antes de actualizar stock');
    }
  }

  ///////////////////////////////////
agregarStock() {
  if (!this.puedeAgregarStock()) {
    this.mostrarAlertaSeleccionIncorrecta();
    return;
  }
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
          id_Bienes: this.bienSeleccionado?.id_Bienes,
          id_Almacen: this.bienSeleccionado?.idAlmacen ?? 1,
          cantidad: 0,
          fecha: new Date().toISOString(),
          tipo_movimiento: 'Ingreso Stock',
          precioUnitario: 0,       // inicializamos en 0
          observacion: '',          // inicializamos vacía
        };

        console.log('Creando nuevo stock con datos:', nuevoStock);

        this._StockServicio.createStock(nuevoStock).subscribe({
          next: (creado: any) => {
            // Actualizamos cantidad en tabla de RecepcionBienes
            this.bienSeleccionado!.cantidadTotal = creado.cantidad ?? 0;

            // Recargamos la tabla usando el servicio principal
            this.serviceRecepcion.getRegistrosPaginados().subscribe(() => {
              // Abrimos modal con el stock recién creado, incluyendo precio y observación
              const stockCreado: StockDto = {
                id_Stock: creado.id_Stock ?? creado,
                id_Bienes: nuevoStock.id_Bienes,
                id_Almacen: nuevoStock.id_Almacen,
                cantidad: nuevoStock.cantidad,
                fecha: nuevoStock.fecha,
                tipo_movimiento: nuevoStock.tipo_movimiento,
                precioUnitario: nuevoStock.precioUnitario,
                observacion: nuevoStock.observacion,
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
        const stockExistente: StockDto = {
          ...resp,
          precioUnitario: resp.precioUnitario ?? 0,
          observacion: resp.observacion ?? '',
        };
        console.log('Stock existente encontrado:', stockExistente);
        this.abrirModalStock(stockExistente);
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
    let bienesParaAsignar: RecepcionBinesDto[] = [];

    if (this.seleccionados.length > 0) {
      // Checkbox → Modal campamentos
      this.abrirModalCampamentos();
      return; // sale de la función
    }

    if (this.bienSeleccionado) {
      // Fila → Modal principal
      bienesParaAsignar = [this.bienSeleccionado];
      this.abrirModalPrincipal(bienesParaAsignar[0]);
      return;
    }

    this._mensajeService.info('Seleccione al menos un bien para asignar');
  }

  // Método para abrir modal con items seleccionados por checkbox
  abrirModalCampamentos() {
    const bienesSeleccionados = this.bienesPaginaActual.filter((b) =>
      this.seleccionados.includes(b.id_Bienes),
    );

    if (bienesSeleccionados.length === 0) {
      this._mensajeService.info('Seleccione al menos un bien para asignar a campamentos');
      return;
    }

    console.log(
      'Abriendo modal campamentos con',
      bienesSeleccionados.length,
      'bienes seleccionados',
    );

    const modalRef = this.modalService.open(ModalCampamentosAsignacion, {
      size: 'lg',
      backdrop: 'static',
      windowClass: 'modal-super-grande'
    });

    // Pasar los datos al componente modal
    modalRef.componentInstance.bienesSeleccionados = [...bienesSeleccionados];

    modalRef.result
      .then(
        (asignacion) => {
          console.log('Modal campamentos cerrado con resultado:', asignacion);
          if (asignacion) {
            // Actualizar las cantidades después de la asignación
            bienesSeleccionados.forEach((b, index) => {
              if (asignacion.cantidades && asignacion.cantidades[index]) {
                b.cantidadTotal = (b.cantidadTotal ?? 0) - asignacion.cantidades[index];
              }
            });
            this.cargarDatos(); // 🔹 Refresca la tabla después de guardar
            this.serviceRecepcion.getStockBajo();
            this.seleccionados = []; // Limpiar selección después de asignar
          }
        },
        (reason) => {
          console.log('Modal campamentos descartado, razón:', reason);
          this._mensajeService.info('Asignación a campamentos cancelada');
        },
      )
      .catch((error) => {
        console.error('Error en promise del modal campamentos:', error);
      });
  }

  // Método para abrir modal con un solo item seleccionado de la tabla
  abrirModalPrincipal(bien: RecepcionBinesDto, event?: Event) {
    // Evitar abrir modal si se hizo click en un checkbox
    if (event) event.stopPropagation();

    this.bienSeleccionado = bien;
    console.log('Abriendo modal principal para el bien:', bien.nombre);

    const modalRef = this.modalService.open(AsignacionBien, {
      size: 'lg',
      backdrop: 'static',
      windowClass: 'modal-asignacion',
    });

    // ✅ CORREGIDO: Pasar el bien individual como bienEncontrado
    modalRef.componentInstance.bienEncontrado = bien; // Cambiado de bienesSeleccionados a bienEncontrado

    modalRef.result.then(
      (asignacion) => {
        console.log('Modal principal cerrado con resultado:', asignacion);
        if (asignacion) {
          bien.cantidadTotal = (bien.cantidadTotal ?? 0) - (asignacion.cantidadEntregada || 0);
          this.cargarDatos(); // 🔹 Refresca la tabla después de guardar
          this.serviceRecepcion.getStockBajo();
          this.bienSeleccionado = null;
        }
      },
      (reason) => {
        console.log('Modal principal descartado, razón:', reason);
        this._mensajeService.info('Asignación cancelada');
      },
    );
  }
  //////////////////////////////////////////////////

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

  formatDateFromBackend(fecha?: string): string {
    if (!fecha) return '-';
    const d = new Date(fecha);

    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0'); // Mes empieza en 0
    const year = d.getFullYear();

    let hours = d.getHours();
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');

    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // Si es 0, poner 12
    const hoursStr = String(hours).padStart(2, '0');

    return `${day}/${month}/${year} ${hoursStr}:${minutes}:${seconds} ${ampm}`;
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
          .map((b) => (b.id_Bienes === dto.id_Bienes ? { ...b, cantidadTotal: dto.cantidad } : b));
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

    // Agregar clase a las filas seleccionadas durante el arrastre
    if (this.seleccionados.length > 0) {
      document.querySelectorAll('tr').forEach((row) => {
        const id = row.getAttribute('data-id');
        if (id && this.seleccionados.includes(Number(id))) {
          row.classList.add('dragging-selected');
        }
      });
    }

    if (event.dataTransfer) {
      // ✅ CORRECCIÓN: Siempre usar los IDs seleccionados (si hay) o el bien arrastrado
      const idsToTransfer = this.seleccionados.length > 0 ? this.seleccionados : [bien.id_Bienes];

      event.dataTransfer.setData('application/json', JSON.stringify({ ids: idsToTransfer }));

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

    // 1. Intentar obtener IDs desde dataTransfer
    if (event.dataTransfer) {
      const data = event.dataTransfer.getData('application/json');
      if (data) {
        try {
          const parsed = JSON.parse(data);
          if (parsed?.ids && Array.isArray(parsed.ids)) {
            idsToDelete = parsed.ids;
            console.log('IDs a eliminar desde dataTransfer:', idsToDelete);
          }
        } catch (e) {
          console.warn('No se pudo parsear dataTransfer:', e);
        }
      }
    }

    // 2. Si no hay dataTransfer, usar seleccionados o el bien arrastrado
    if (idsToDelete.length === 0) {
      idsToDelete =
        this.seleccionados.length > 0
          ? [...this.seleccionados]
          : this.draggedBien?.id_Bienes
            ? [this.draggedBien.id_Bienes]
            : [];
      console.log('IDs a eliminar desde selección:', idsToDelete);
    }

    if (idsToDelete.length > 0) {
      // Confirmación antes de eliminar
      this._mensajeService
        .confirm(
          '¿Está seguro?',
          `¿Desea eliminar ${idsToDelete.length} bien(es)? Esta acción no se puede deshacer.`,
        )
        .then((confirmado) => {
          if (!confirmado) {
            this.resetDragState();
            return;
          }

          this.serviceRecepcion.deleteMultiple(idsToDelete).subscribe({
            next: () => {
              // ✅ CORRECCIÓN: Limpiar los seleccionados eliminados
              this.seleccionados = this.seleccionados.filter((id) => !idsToDelete.includes(id));

              // También limpiar bienesSeleccionados si lo estás usando
              this.bienesSeleccionados = this.bienesSeleccionados.filter(
                (b) => !idsToDelete.includes(b.id_Bienes),
              );

              // ✅ IMPORTANTE: Restablecer el estado de las celdas
              this.bienSeleccionado = null;
              this.todosSeleccionados = false;

              this.cargarDatos();
              this._mensajeService.exito(`Se eliminaron ${idsToDelete.length} bienes ✅`);
            },
            error: (err) => {
              console.error('Error eliminando:', err);
              this._mensajeService.error(
                'Error al eliminar , fijate si el bien esta asociado a una asignacion',
              );
            },
          });

          this.resetDragState();
        });
    } else {
      this._mensajeService.error('No se pudo determinar qué eliminar');
      this.resetDragState();
    }

    // efecto shake visual del tacho
    this.isShaking = true;
    setTimeout(() => (this.isShaking = false), 400);
  }

  // Método auxiliar para resetear drag
  // Asegúrate de tener este método para resetear el estado de arrastre
  private resetDragState() {
    this.draggedBien = null;
    this.draggingBien = false;
    this.hoverTrashBien = false;

    // Quitar clases de arrastre
    document.querySelectorAll('tr.dragging-selected').forEach((row) => {
      row.classList.remove('dragging-selected');
    });
  }
  onDragOverTrashBien(event: DragEvent) {
    event.preventDefault();
    this.hoverTrashBien = true;
  }

  onDragEndBien() {
    this.resetDragState();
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

  // Selección/desselección individual (checkbox normal) con Shift

  // Selecciona/deselecciona todos los visibles

  // Saber si todos los visibles están seleccionados (para checkbox del header)

  /////////eliminar

  eliminarSeleccionados() {
    if (this.bienesSeleccionados.length === 0) {
      this._mensajeService.info('Seleccione al menos un bien para eliminar');
      return;
    }

    const ids = this.bienesSeleccionados.map((b) => b.id_Bienes);

    this._mensajeService
      .confirm(
        '¿Está seguro?',
        `¿Desea eliminar ${ids.length} bien(es)? Esta acción no se puede deshacer.`,
      )
      .then((confirmado) => {
        if (!confirmado) return;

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

  ////selecionadores
  // Saber si un bien ya está seleccionado

  // Selección individual (click normal)
  toggleSeleccion(bien: RecepcionBinesDto, event: Event) {
    const checked = (event.target as HTMLInputElement).checked;

    if (checked) {
      if (!this.isBienSeleccionado(bien)) {
        this.bienesSeleccionados.push(bien);
      }
    } else {
      this.bienesSeleccionados = this.bienesSeleccionados.filter(
        (b) => b.id_Bienes !== bien.id_Bienes,
      );
    }
  }

  // Selección con SHIFT (rango)
  toggleSeleccionConShift(bien: any, index: number, event: any): void {
    const id = bien.id_Bienes;

    if (event.target.checked) {
      if (!this.seleccionados.includes(id)) {
        this.seleccionados.push(id);
      }
    } else {
      this.seleccionados = this.seleccionados.filter((x) => x !== id);
    }
  }

  // En tu método toggleCheck, agrega esta lógica al final:
  toggleCheck(bien: any, event?: Event) {
    if (event) {
      event.stopPropagation(); // Detener la propagación del evento
    }

    const index = this.seleccionados.indexOf(bien.id_Bienes);
    if (index > -1) {
      this.seleccionados.splice(index, 1);
    } else {
      this.seleccionados.push(bien.id_Bienes);
    }

    this.actualizarEstadoCheckboxPadre();
  }
  // ✅ NUEVO: Método para actualizar el estado del checkbox padre
  actualizarEstadoCheckboxPadre() {
    // Si no hay elementos en la página actual, desmarcar el padre
    if (this.bienesPaginaActual.length === 0) {
      this.todosSeleccionados = false;
      return;
    }

    // Verificar si todos los elementos de la página actual están seleccionados
    const todosSeleccionadosEnPagina = this.bienesPaginaActual.every((bien) =>
      this.seleccionados.includes(bien.id_Bienes),
    );

    // Verificar si hay al menos un elemento seleccionado pero no todos
    const algunosSeleccionados =
      this.bienesPaginaActual.some((bien) => this.seleccionados.includes(bien.id_Bienes)) &&
      !todosSeleccionadosEnPagina;

    // Actualizar el estado del checkbox padre
    this.todosSeleccionados = todosSeleccionadosEnPagina;

    // Opcional: Si quieres manejar estado indeterminado (tres estados)
    // Podrías agregar una propiedad para el estado indeterminado
    // this.estadoIndeterminado = algunosSeleccionados;
  }

  // Seleccionar/deseleccionar todos los de la página actual
  toggleSeleccionTodos(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;

    if (checked) {
      this.bienesPaginaActual.forEach((bien) => {
        if (!this.isBienSeleccionado(bien)) this.bienesSeleccionados.push(bien);
      });
    } else {
      this.bienesSeleccionados = this.bienesSeleccionados.filter(
        (bien) => !this.bienesPaginaActual.some((b) => b.id_Bienes === bien.id_Bienes),
      );
    }
  }

  // Saber si todos están seleccionados (para el checkbox header)
  isTodosSeleccionados(): boolean {
    return (
      this.bienesPaginaActual.length > 0 &&
      this.bienesPaginaActual.every((b) => this.isBienSeleccionado(b))
    );
  }

  puedeAsignar(): boolean {
    return !!this.bienSeleccionado || this.seleccionados.length > 0;
  }
}
