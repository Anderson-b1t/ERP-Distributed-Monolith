import { Component, inject, Input } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal, NgbModalConfig, NgbModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import * as XLSX from 'xlsx';
import * as pdfjsLib from 'pdfjs-dist';
import { RecepcionBienesService } from 'src/app/features/inventarios-bienes/services/RecepcionBienes.service';
import { RecepcionBinesDto } from 'src/app/features/inventarios-bienes/Dto/RecepcionBinesDto';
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
export class ModalSubirBien {
  @Input() bien: any;

  archivoSeleccionado: File | null = null;
  itemsCargados: RecepcionBinesDto[] = [];

  formularioRegistro!: FormGroup;
  private _recepcionService = inject(RecepcionBienesService);
   private _categoriaService = inject(CategoriaService); // <-- inyectar el servicio de categorías
  private fb = inject(FormBuilder);
  public activeModal = inject(NgbActiveModal);

  categoriasDisponibles: CategoriaBienDto[] = []; // <-- declaramos la propiedad
  constructor() {
    this.formularioRegistro = this.fb.group({
      archivo: [null, Validators.required],
    });

      this.cargarCategorias(); // <-- cargar categorías al inicializar
  }



   cargarCategorias() {
    this._categoriaService.getList().subscribe({
      next: (data) => this.categoriasDisponibles = data,
      error: (err) => console.error('Error al cargar categorías:', err),
    });
  }


  // Detecta archivo
async onFileSelected(event: any) {
  const file: File = event.target.files[0];
  if (!file) return;

  this.archivoSeleccionado = file;

  // ✅ Actualizamos el form control
  this.formularioRegistro.patchValue({ archivo: file });
  this.formularioRegistro.get('archivo')?.updateValueAndValidity();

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
    const rows: any[] = XLSX.utils.sheet_to_json(sheet);

    this.itemsCargados = rows.map((row: any) => {
      // buscar idCategoria según el nombre
      const categoria = this.categoriasDisponibles.find(c => c.nombre.trim() === row['Categoria']?.trim());

      return {
        id_Bienes: 0,
        nombre: row['Nombre'] || '',
        marca: row['Marca'] || null,
        codigo: row['Codigo'] || null,
        cantidadTotal: Number(row['CantidadTotal']) || 0,
        unidad: row['Unidad'] || null,
        fecha: row['Fecha'] || new Date().toISOString(),
        tipoMovimiento: row['TipoMovimiento'] || 'Ingreso Stock',
        categoriaNombre: row['Categoria'] || '',
        idCategoria: categoria ? categoria.idCategoria : null, // <-- aquí asignamos idCategoria
        descripcion: row['Descripcion'] || null,
        imagen: null,
        idAlmacen: 1
      } as RecepcionBinesDto;
    });

    console.log('Excel cargado:', this.itemsCargados);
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

  const lineas = textoTotal.split('\n').filter((l) => l.trim() !== '');
  this.itemsCargados = lineas.map((l) => {
    const cols = l.split(',');

    // buscar idCategoria según nombre
    const categoria = this.categoriasDisponibles.find(c => c.nombre.trim() === cols[7]?.trim());

    return {
      id_Bienes: 0,
      nombre: cols[0]?.trim() || '',
      marca: cols[1]?.trim() || null,
      codigo: cols[2]?.trim() || null,
      cantidadTotal: Number(cols[3]) || 0,
      unidad: cols[4]?.trim() || null,
      fecha: cols[5]?.trim() || new Date().toISOString(),
      tipoMovimiento: cols[6]?.trim() || 'Ingreso Stock',
      categoriaNombre: cols[7]?.trim() || '',
      idCategoria: categoria ? categoria.idCategoria : null, // <-- asignamos idCategoria
      descripcion: cols[8]?.trim() || null,
      imagen: null,
      idAlmacen: 1
    } as RecepcionBinesDto;
  });

  console.log('PDF parseado:', this.itemsCargados);
}

  // ---------- Subir al backend ----------
  subirRegistro() {
    if (!this.archivoSeleccionado) {
      alert('Primero selecciona un archivo');
      return;
    }

    this._recepcionService.registrarMasivo(this.archivoSeleccionado).subscribe({
      next: () => this.activeModal.close('ok'),
      error: (err) => console.error('Error en la carga masiva', err),
    });
  }
}
