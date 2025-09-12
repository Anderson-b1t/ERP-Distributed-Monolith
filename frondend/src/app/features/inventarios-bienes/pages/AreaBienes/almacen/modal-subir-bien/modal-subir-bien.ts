  import {
    ChangeDetectorRef,
    Component,
    EventEmitter,
    inject,
    Input,
    OnInit,
    Output,
  } from '@angular/core';
  import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
  import { NgbActiveModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';
  import { CommonModule } from '@angular/common';
  import { ReactiveFormsModule, FormsModule } from '@angular/forms';
  import * as XLSX from 'xlsx';
  import * as pdfjsLib from 'pdfjs-dist';
  import { RecepcionBienesService } from 'src/app/features/inventarios-bienes/services/RecepcionBienes.service';
  import {
    CreateRecepcionBinesDto,
    RecepcionBinesDto,
  } from 'src/app/features/inventarios-bienes/Dto/RecepcionBinesDto';
  import { CategoriaBienDto } from 'src/app/features/inventarios-bienes/Dto/CategoriaBienDto';
  import { CategoriaService } from 'src/app/features/inventarios-bienes/services/categoriaBien.service';
  import { from, of } from 'rxjs';
  import { concatMap, catchError, delay } from 'rxjs/operators';
  import { MensajeService } from '@/src/app/core/services/eventos.service';

  @Component({
    selector: 'app-modal-subir-bien',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, FormsModule, NgbModule],
    templateUrl: './modal-subir-bien.html',
    styleUrls: ['./modal-subir-bien.css'],
  })
  export class ModalSubirBien implements OnInit {
    @Input() bien: any;
    @Output() loteSubido = new EventEmitter<{ idLote: string; nombre: string }>();
    idCat: number = 0;

    archivoSeleccionado: File | null = null;
    itemsCargados: CreateRecepcionBinesDto[] = [];
    camposFaltantes: string[] = [];
    idLote: string | null = null;
    formularioRegistro!: FormGroup;
    private _recepcionService = inject(RecepcionBienesService);
    private _categoriaService = inject(CategoriaService);
    private fb = inject(FormBuilder);
    public activeModal = inject(NgbActiveModal);
    private cdr = inject(ChangeDetectorRef);
    private _mensajeService = inject(MensajeService);

    categoriasDisponibles: CategoriaBienDto[] = [];

    encabezadosValidos: string[] = [
      'nombre',
      'marca',
      'codigo',
      'cantidadTotal',
      'unidad',
      'fecha',
      'categoriaNombre',
      'descripcion',
      'imagen',
      'tipoMovimiento',
    ];

    private encabezadosAlias: Record<string, string[]> = {
      nombre: ['nombre', 'nom', 'producto', 'Nombre', 'Nombres', 'nombres'],
      marca: ['marca', 'brand', 'marcas', 'Marcas', 'Marca'],
      codigo: ['codigo', 'cod', 'código', 'Codigo', 'Codigos', 'codigos'],
      cantidadTotal: ['cantidad', 'cant', 'cantidadtotal', 'cantTotal','Cantidad'],
      unidad: ['unidad', 'u', 'unidadMedida', 'Unidad', 'Unidades', 'unidades'],
      fecha: ['fecha', 'date', 'fech', 'fechas', 'Fechas', 'Fecha'],
      categoriaNombre: [
        'categoria',
        'categoría',
        'categoriaNombre',
        'categorias',
        'Categorias',
        'Categoria',
      ],
      imagen: ['imagen', 'img', 'foto', 'fotourl', 'fotoUrl', 'imagenes', 'Imagen', 'Imagenes'],
      descripcion: ['descripcion', 'Descripcion', 'Des.', 'descrip', 'des'],
      tipoMovimiento: ['TipoMovimiento', 'Tipo Movimiento', 'tipo movimiento', 'tipomovimiento'],
    };

    ngOnInit(): void {
      this.formularioRegistro = this.fb.group({});
      this.cargarCategorias();
    }
    trackByIdBien(index: number, item: CreateRecepcionBinesDto): number {
      return item.id_Bienes || index;
    }

    cargarCategorias() {
      this._categoriaService.getLista().subscribe({
        next: (data) => {
          this.categoriasDisponibles = data;
          this.cdr.detectChanges();
        },
        error: (err) => console.error('Error al cargar categorías:', err),
      });
    }

    private mapearHeadersExcel(headersExcel: string[]): Record<number, string> {
      const map: Record<number, string> = {};
      headersExcel.forEach((h, idx) => {
        const nombre = h.toString().trim().toLowerCase();
        for (const key in this.encabezadosAlias) {
          if (this.encabezadosAlias[key].some((alias) => alias.toLowerCase() === nombre)) {
            map[idx] = key; // columna idx → campoDTO
            return;
          }
        }
        map[idx] = nombre; // si no hay alias, se queda igual
      });
      return map;
    }

    async onFileSelected(event: any) {
      const file: File = event.target.files[0];
      if (!file) return;
      this.archivoSeleccionado = file;

      const ext = file.name.split('.').pop()?.toLowerCase();
      if (ext === 'xlsx' || ext === 'xls') this.leerExcel(file);
      else if (ext === 'pdf') await this.leerPDF(file);
      else alert('Formato no soportado. Solo Excel o PDF.');
    }


    leerExcel(file: File) {
  const reader = new FileReader();
  reader.onload = (e: ProgressEvent<FileReader>) => {
    const target = e.target as FileReader;
    if (!target?.result) return;

    const data = new Uint8Array(target.result as ArrayBuffer);
    const wb = XLSX.read(data, { type: 'array' });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const rows: (string | number)[][] = XLSX.utils.sheet_to_json(sheet, { header: 1 });

    if (!rows.length) return;

    // 1️⃣ Leer encabezados originales
    const headersRaw: string[] = rows[0].map((h: string | number) => (h || '').toString().trim());

    // 2️⃣ Mapear encabezados a campos DTO usando aliases
    const headersMap = this.mapearHeadersExcel(headersRaw); // {0: 'nombre', 1: 'marca', ...}

    // 3️⃣ Detectar campos faltantes basados en los encabezados mapeados
    this.detectarCamposFaltantes(Object.values(headersMap));

    // 4️⃣ Mapear filas al DTO del backend
    this.itemsCargados = rows.slice(1).map((fila: (string | number)[]) =>
      this.mapFilaADTO(fila, headersMap)
    );

    // 5️⃣ Procesar imágenes
    this.procesarImagenes(this.itemsCargados);

    this.cdr.detectChanges();
  };
  reader.readAsArrayBuffer(file);
}

async leerPDF(file: File) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let texto = '';

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    texto += content.items.map((item: any) => item.str).join(' ') + '\n';
  }

  const lineas = texto.split('\n').filter((l) => l.trim());
  if (!lineas.length) return;

  // 1️⃣ Leer encabezados originales
  const headersRaw = lineas[0].split(',').map((h) => h.trim());

  // 2️⃣ Mapear encabezados a campos DTO usando aliases
  const headersMap = this.mapearHeadersExcel(headersRaw);

  // 3️⃣ Detectar campos faltantes basados en los encabezados mapeados
  this.detectarCamposFaltantes(Object.values(headersMap));

  // 4️⃣ Mapear filas al DTO del backend
  this.itemsCargados = lineas.slice(1).map((linea) => {
    const cols = linea.split(',');
    return this.mapFilaADTO(cols, headersMap);
  });

  // 5️⃣ Procesar imágenes
  this.procesarImagenes(this.itemsCargados);

  this.cdr.detectChanges();
}


    private mapFilaADTO(fila: any[], headersMap: Record<number, string>): CreateRecepcionBinesDto {
      const item: any = {};
      Object.entries(headersMap).forEach(([idxStr, campoDTO]) => {
        const idx = Number(idxStr);
        item[campoDTO] = fila[idx] ?? null;
      });

      // Normalizar categoría
      const nombreCategoriaExcel = (item.categoriaNombre || '').trim().toLowerCase();
      const cat = this.categoriasDisponibles.find(
        (c) => c.nombre.trim().toLowerCase() === nombreCategoriaExcel,
      );

      return {
        nombre: item.nombre || '',
        marca: item.marca || '',
        codigo: item.codigo || '',
        cantidadTotal: Number(item.cantidadTotal) || 0,
        unidad: item.unidad || '',
        fecha: item.fecha || new Date().toISOString(),
        tipoMovimiento: item.tipoMovimiento || 'Ingreso Stock',
        categoriaNombre: cat?.nombre || item.categoriaNombre || '',
        idCategoria: cat?.idCategoria || null,
        imagen: item.imagen || null,
        descripcion: item.descripcion || null,
        idAlmacen: 1,
      };
    }

    private procesarImagenes(items: CreateRecepcionBinesDto[]) {
      from(items)
        .pipe(
          concatMap((item) => {
            if (!item.codigo) return of(item);

            // Primero buscar en backend
            return this._recepcionService.getImagenPorCodigo(item.codigo).pipe(
              concatMap((urlBackend) => {
                const imagen = typeof urlBackend === 'string' ? urlBackend : null;
                if (imagen) {
                  item.imagen = imagen;
                  return of(item);
                } else {
                  return this._recepcionService.buscarImagenGoogle(item.codigo).pipe(
                    catchError((err) => {
                      console.error(`No se pudo obtener imagen de Google para ${item.codigo}`, err);
                      return of(null); // devolvemos null
                    }),
                    concatMap((urlGoogle) => {
                      item.imagen = typeof urlGoogle === 'string' ? urlGoogle : null;
                      return of(item);
                    }),
                    delay(1000),
                  );
                }
              }),
              catchError((err) => {
                console.error(`Error buscando imagen en backend para ${item.codigo}`, err);
                return of(item);
              }),
            );
          }),
        )
        .subscribe({
          next: () => {
            this.cdr.detectChanges(); // Actualiza la vista en tiempo real
          },
          complete: () => {
            console.log('Todas las imágenes procesadas');
          },
        });
    }

    private obtenerValor(fila: any[], headersExcel: string[], campoDTO: string): string | null {
      const idx = headersExcel.findIndex(
        (h) => (h || '').toString().trim().toLowerCase() === campoDTO.toLowerCase(),
      );
      return idx >= 0 ? (fila[idx] ?? null) : null;
    }

    private detectarCamposFaltantes(headersExcel: string[]) {
      this.camposFaltantes = this.encabezadosValidos.filter(
        (campo) =>
          !headersExcel.some(
            (h) => (h || '').toString().trim().toLowerCase() === campo.toLowerCase(),
          ),
      );

      this.camposFaltantes = this.camposFaltantes.filter((c) => c !== 'imagen');
      // Crear controles reactivos
      this.camposFaltantes.forEach((campo) => {
        if (!this.formularioRegistro.contains(campo)) {
          const control =
            campo === 'fecha' || campo === 'categoriaNombre'
              ? new FormControl(null, Validators.required)
              : new FormControl('', Validators.required);
          this.formularioRegistro.addControl(campo, control);
        }
      });

      this.suscribirCambiosCamposFaltantes();
    }

    private suscribirCambiosCamposFaltantes() {
      // Limpiar suscripciones anteriores
      Object.keys(this.formularioRegistro.controls).forEach((key) => {
        this.formularioRegistro.get(key)?.valueChanges.subscribe();
      });

      this.formularioRegistro
        .get('categoriaNombre')
        ?.valueChanges.subscribe((cat: CategoriaBienDto) => {
          if (cat) {
            this.itemsCargados = this.itemsCargados.map((item) => ({
              ...item,
              idCategoria: cat.idCategoria,
              categoriaNombre: cat.nombre,
            }));
            this.cdr.detectChanges();
          }
        });

      // Suscripción general para los demás campos
      this.formularioRegistro.valueChanges.subscribe((valores) => {
        this.itemsCargados = this.itemsCargados.map((item) => {
          const nuevoItem: CreateRecepcionBinesDto = { ...item };

          this.camposFaltantes.forEach((campo) => {
            if (campo === 'categoriaNombre') return; // ya manejado arriba
            const valor = valores[campo];
            if (valor !== null && valor !== undefined && valor !== '') {
              if (campo === 'fecha') {
                nuevoItem.fecha = new Date(valor).toISOString();
              } else if (campo === 'cantidadTotal') {
                nuevoItem.cantidadTotal = Number(valor);
              } else {
                (nuevoItem as any)[campo] = valor;
              }
            }
          });

          return nuevoItem;
        });

        this.cdr.detectChanges();
      });
    }

    private completarCamposFaltantes(item: any): CreateRecepcionBinesDto {
      const nuevoItem: CreateRecepcionBinesDto = { ...item };

      this.camposFaltantes.forEach((campo) => {
        const valor = this.formularioRegistro.get(campo)?.value;
        if (valor !== undefined && valor !== null && valor !== '') {
          if (campo === 'categoriaNombre') {
            const cat = valor as CategoriaBienDto;
            nuevoItem.idCategoria = cat?.idCategoria || null;
            nuevoItem.categoriaNombre = cat?.nombre || '';
          } else if (campo === 'fecha') {
            nuevoItem.fecha = new Date(valor).toISOString();
          } else if (campo === 'cantidadTotal') {
            nuevoItem.cantidadTotal = Number(valor);
          } else {
            (nuevoItem as any)[campo] = valor;
          }
        }
      });

      return nuevoItem;
    }

    private mapearDTOBackend(items: CreateRecepcionBinesDto[]): any[] {
      return items.map((item) => {
        const cat = this.categoriasDisponibles.find(
          (c) => c.nombre.trim().toLowerCase() === item.categoriaNombre.trim().toLowerCase(),
        );

        return {
          nombre: item.nombre,
          marca: item.marca,
          codigo: item.codigo,
          unidad: item.unidad,
          idcategoria: cat?.idCategoria || item.idCategoria || 0, // 👈 back espera esto
          descripcion: item.descripcion,
          imagen: item.imagen,
          cantidad: item.cantidadTotal, // 👈 back espera "cantidad"
          tipomovimiento: item.tipoMovimiento,
          fecha: item.fecha,
          id_Bienes: item.id_Bienes || 0,
        };
      });
    }

    private generarExcel(registros: any[]): File {
      const ws = XLSX.utils.json_to_sheet(registros);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Registros');
      const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });

      return new File([wbout], 'registros.xlsx', {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
    }

   subirRegistro() {
  if (!this.archivoSeleccionado) {
    alert('Seleccione un archivo primero');
    return;
  }

  // 1️⃣ Normalizar items cargados con los valores del formulario
  this.itemsCargados = this.itemsCargados.map((item) => this.completarCamposFaltantes(item));

  // 2️⃣ Mapear al DTO que espera el backend
  const registros = this.mapearDTOBackend(this.itemsCargados);

  // 3️⃣ Generar Excel en memoria
  const archivoFinal = this.generarExcel(registros);

  // 4️⃣ Enviar al backend
  this._recepcionService.registrarMasivoDTO(archivoFinal).subscribe({
    next: (resp: { idLote: string; bienes: RecepcionBinesDto[] }) => {
      // Asignar IDs de backend
      this.itemsCargados = this.itemsCargados.map((item, idx) => {
        const bienResp = resp.bienes?.[idx];
        return {
          ...item,
          id_Bienes: bienResp?.id_Bienes ?? item.id_Bienes,
        };
      });

      // Guardar imágenes asociadas
      resp.bienes?.forEach((bien, idx) => {
        const imagenUrl = this.itemsCargados[idx]?.imagen;
        if (bien && imagenUrl) {
          this._recepcionService.guardarImagenUrl(bien.id_Bienes, imagenUrl).subscribe();
        }
      });

      // Emitir evento del lote subido
      this.loteSubido.emit({
        idLote: resp.idLote,
        nombre: this.archivoSeleccionado!.name,
      });

      // Mostrar mensaje de éxito
      this._mensajeService.exito('Se subió con éxito el archivo');

      // ✅ Llamar a getStockBajo() si hay bienes con stock bajo
      this._recepcionService.getStockBajo();

      // Refrescar lista de lotes y cerrar modal
      this._recepcionService.cargarLotesDisponibles();
      this.cdr.detectChanges();
      this.activeModal.close('ok');
    },
    error: (err) => {
      console.error('❌ Error en carga masiva', err);
      this._mensajeService.error('Ocurrió un error al subir el archivo');
    },
  });
}

  }
