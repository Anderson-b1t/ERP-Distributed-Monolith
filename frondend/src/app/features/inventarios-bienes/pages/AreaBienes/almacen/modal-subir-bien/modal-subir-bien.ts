import { Component, inject, Input } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal, NgbModal, NgbModalConfig, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

import * as XLSX from 'xlsx';          // 📦 Excel
import * as pdfjsLib from 'pdfjs-dist'; // 📦 PDF

import { RegistroBienService } from 'src/app/features/inventarios-bienes/services/registroBIen.service';
import { RegistrarBienDto } from 'src/app/features/inventarios-bienes/Dto/RegistroBienDto';

// Modelo de referencia
// idBienes?: number;
// nombre: string;
// marca: string;
// codigo: string;
// cantidadTotal: number;
// unidad: string;
// fecha: string;
// idCategoria?: number;
// nombreCategoria?: string;
// imagen: string | null;

@Component({
  selector: 'app-modal-subir-bien',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, NgbModule],
  templateUrl: './modal-subir-bien.html',
  styleUrl: './modal-subir-bien.css',
  providers: [NgbModalConfig, NgbModal],
})
export class ModalSubirBien {
  @Input() bien: any;
archivoSeleccionado: File | null = null;

  formularioRegistro!: FormGroup;
  itemsCargados: RegistrarBienDto[] = []; // aquí se guardan los ítems cargados del Excel/PDF

  private _registroBienServicio = inject(RegistroBienService);

  constructor(
    public activeModal: NgbActiveModal,
    private fb: FormBuilder,
  ) {
    this.formularioRegistro = this.fb.group({
      archivo: [null, Validators.required]
    });
  }

  // Detecta archivo
async onFileSelected(event: any) {
  const file: File = event.target.files[0];
  if (!file) return;

  this.archivoSeleccionado = file; // ✅ lo guardamos para luego enviarlo

  const extension = file.name.split('.').pop()?.toLowerCase();

  if (extension === 'xlsx' || extension === 'xls') {
    this.leerExcel(file);
  } else if (extension === 'pdf') {
    await this.leerPDF(file);
  } else {
    alert('Formato no soportado. Solo Excel o PDF.');
  }
}


  // ---------- 📊 Lectura Excel ----------
  leerExcel(file: File) {
    const reader = new FileReader();
    reader.onload = (e: any) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const rows: any[] = XLSX.utils.sheet_to_json(sheet);

      this.itemsCargados = rows.map((row: any) => ({
        idBienes: 0,
        nombre: row['Nombre'] || '',
        marca: row['Marca'] || '',
        codigo: row['Codigo'] || '',
        cantidadTotal: Number(row['CantidadTotal']) || 0,
        unidad: row['Unidad'] || '',
        fecha: row['Fecha'] || new Date().toISOString().split('T')[0],
        idCategoria: row['IdCategoria'] ? Number(row['IdCategoria']) : null,
        nombreCategoria: row['NombreCategoria'] || '',
        imagen: null
      }));

      console.log('Excel cargado:', this.itemsCargados);
    };
    reader.readAsArrayBuffer(file);
  }



  // ---------- 📄 Lectura PDF ----------
  async leerPDF(file: File) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    let textoTotal = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const strings = content.items.map((item: any) => item.str);
      textoTotal += strings.join(' ') + '\n';
    }

    console.log('Texto PDF bruto:', textoTotal);

    // 🔹 Aquí debes ajustar según el formato real del PDF
    // Ejemplo simple: cada línea tiene los datos separados por coma
    const lineas = textoTotal.split('\n').filter(l => l.trim() !== '');
    this.itemsCargados = lineas.map(l => {
      const cols = l.split(',');
      return {
        idBienes: 0,
        nombre: cols[0]?.trim() || '',
        marca: cols[1]?.trim() || '',
        codigo: cols[2]?.trim() || '',
        cantidadTotal: Number(cols[3]) || 0,
        unidad: cols[4]?.trim() || '',
        fecha: cols[5]?.trim() || new Date().toISOString().split('T')[0],
        idCategoria: cols[6] ? Number(cols[6]) : null,
        nombreCategoria: cols[7]?.trim() || '',
        imagen: null
      } as RegistrarBienDto;
    });

    console.log('PDF parseado:', this.itemsCargados);
  }

  // ---------- 📥 Subir al backend ----------
SubirRegistro() {
  if (this.archivoSeleccionado) {
    this._registroBienServicio.registrarMasivo(this.archivoSeleccionado).subscribe({
      next: () => {
        this.activeModal.close('ok');
      },
      error: (err) => {
        console.error('Error en la carga masiva', err);
      },
    });
  } else {
    alert('Primero selecciona un archivo');
  }
}


}
