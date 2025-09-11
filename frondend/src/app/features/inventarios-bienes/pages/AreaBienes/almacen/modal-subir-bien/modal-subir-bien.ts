import { Component, inject, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
import { NgbActiveModal, NgbModalConfig, NgbModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';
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

@Component({
  selector: 'app-modal-subir-bien',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, NgbModule],
  templateUrl: './modal-subir-bien.html',
  styleUrls: ['./modal-subir-bien.css'],
  providers: [NgbModalConfig, NgbModal],
})
export class ModalSubirBien implements OnInit {
  @Input() bien: any;

  archivoSeleccionado: File | null = null;
  itemsCargados: CreateRecepcionBinesDto[] = [];
  camposFaltantes: string[] = [];

  formularioRegistro!: FormGroup;
  private _recepcionService = inject(RecepcionBienesService);
  private _categoriaService = inject(CategoriaService);
  private fb = inject(FormBuilder);
  public activeModal = inject(NgbActiveModal);

  categoriasDisponibles: CategoriaBienDto[] = [];

  encabezadosDTO: string[] = [
    'nombre',
    'marca',
    'codigo',
    'cantidadTotal',
    'unidad',
    'fecha',
    'tipoMovimiento',
    'categoriaNombre',
    'idCategoria',
    'imagen',
    'descripcion',
    'idAlmacen',
  ];

  ngOnInit(): void {
    this.formularioRegistro = this.fb.group({});
    this.cargarCategorias();
  }

  cargarCategorias() {
    this._categoriaService.getList().subscribe({
      next: (data) => (this.categoriasDisponibles = data),
      error: (err) => console.error('Error al cargar categorías:', err),
    });
  }

  async onFileSelected(event: any) {
    const file: File = event.target.files[0];
    if (!file) return;

    this.archivoSeleccionado = file;
    const extension = file.name.split('.').pop()?.toLowerCase();

    if (extension === 'xlsx' || extension === 'xls') {
      this.leerExcel(file);
    } else if (extension === 'pdf') {
      await this.leerPDF(file);
    } else {
      alert('Formato no soportado. Solo Excel o PDF.');
    }
  }

  // ---------- Excel ----------
  leerExcel(file: File) {
    const reader = new FileReader();
    reader.onload = (e: any) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const rows: any[] = XLSX.utils.sheet_to_json(sheet, { header: 1 }); // obtenemos filas como array

      if (rows.length < 2) return;

      const headersExcel: string[] = rows[0].map((h: string) =>
        (h || '').toString().trim().toLowerCase(),
      );
      this.detectarCamposFaltantes(headersExcel);

      const datos = rows.slice(1); // filas sin encabezado
      this.itemsCargados = datos.map((fila: any[]) => {
        const dto: CreateRecepcionBinesDto = {
          nombre: this.obtenerValor(fila, headersExcel, 'nombre') || '',
          marca: this.obtenerValor(fila, headersExcel, 'marca') || '',
          codigo: this.obtenerValor(fila, headersExcel, 'codigo') || '',
          cantidadTotal: Number(this.obtenerValor(fila, headersExcel, 'cantidadtotal')) || 0,
          unidad: this.obtenerValor(fila, headersExcel, 'unidad') || '',
          fecha: this.obtenerValor(fila, headersExcel, 'fecha') || new Date().toISOString(),
          tipoMovimiento:
            this.obtenerValor(fila, headersExcel, 'tipomovimiento') || 'Ingreso Stock',
          categoriaNombre: this.obtenerValor(fila, headersExcel, 'categorianombre') || '',
          idCategoria: null,
          imagen: null,
          descripcion: null,
          idAlmacen: 1,
        };
        return dto;
      });
    };
    reader.readAsArrayBuffer(file);
  }

  // ---------- PDF ----------
  async leerPDF(file: File) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let textoTotal = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      textoTotal += content.items.map((item: any) => item.str).join(' ') + '\n';
    }

    // Procesar PDF como CSV simple (separado por comas)
    const lineas = textoTotal.split('\n').filter((l) => l.trim() !== '');
    const headersExcel = lineas[0].split(',').map((h) => h.trim().toLowerCase());
    this.detectarCamposFaltantes(headersExcel);

    this.itemsCargados = lineas.slice(1).map((linea) => {
      const cols = linea.split(',');
      const dto: CreateRecepcionBinesDto = {
        nombre: this.obtenerValor(cols, headersExcel, 'nombre') || '',
        marca: this.obtenerValor(cols, headersExcel, 'marca') || '',
        codigo: this.obtenerValor(cols, headersExcel, 'codigo') || '',
        cantidadTotal: Number(this.obtenerValor(cols, headersExcel, 'cantidadtotal')) || 0,
        unidad: this.obtenerValor(cols, headersExcel, 'unidad') || '',
        fecha: this.obtenerValor(cols, headersExcel, 'fecha') || new Date().toISOString(),
        tipoMovimiento: this.obtenerValor(cols, headersExcel, 'tipomovimiento') || 'Ingreso Stock',
        categoriaNombre: this.obtenerValor(cols, headersExcel, 'categorianombre') || '',
        idCategoria: null,
        imagen: null,
        descripcion: null,
        idAlmacen: 1,
      };
      return dto;
    });
  }

  // ---------- Ayudas ----------
  private obtenerValor(fila: any[], headersExcel: string[], campoDTO: string): string | null {
    const idx = headersExcel.findIndex(
      (h) => h.replace(/\s+/g, '').toLowerCase() === campoDTO.toLowerCase(),
    );
    if (idx >= 0) return fila[idx] ?? null;
    return null;
  }

  private detectarCamposFaltantes(headersExcel: string[]) {
    this.camposFaltantes = this.encabezadosDTO.filter((campo) => {
      if (['idCategoria', 'idAlmacen', 'imagen', 'descripcion'].includes(campo)) return false; // ignorar campos internos
      return !headersExcel.some((h) => h.replace(/\s+/g, '').toLowerCase() === campo.toLowerCase());
    });

    // crear controles para campos faltantes
    this.camposFaltantes.forEach((campo) => {
      if (!this.formularioRegistro.contains(campo)) {
        this.formularioRegistro.addControl(campo, new FormControl('', Validators.required));
      }
    });
  }

  // ---------- Subir al backend ----------
  subirRegistro() {
    if (!this.archivoSeleccionado) {
      alert('Primero selecciona un archivo');
      return;
    }

    // Aplicar valores de campos faltantes a todos los registros
    this.itemsCargados.forEach((item) => {
      this.camposFaltantes.forEach((campo) => {
        const valor = this.formularioRegistro.get(campo)?.value;
        if (valor !== undefined) {
          (item as any)[campo] = valor;
        }
      });
    });

    // Llamar al servicio
    const registrosParaEnviar: RecepcionBinesDto[] = this.itemsCargados.map((item) => ({
      ...item,
      id_Bienes: 0, // necesario para cumplir el tipo
    }));
    this._recepcionService.registrarMasivoDTO(registrosParaEnviar).subscribe({
      next: () => this.activeModal.close('ok'),
      error: (err) => console.error('Error en la carga masiva', err),
    });
  }
}
