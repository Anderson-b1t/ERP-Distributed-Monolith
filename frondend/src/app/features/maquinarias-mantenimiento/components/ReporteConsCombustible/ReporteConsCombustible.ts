import { Component, inject, ViewChild } from '@angular/core';
import { MensajeService } from '../../services/eventos.service';
import { ConCombustibleService } from '../../services/ConCombustible.service';
import { take } from 'rxjs';
import { AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgbDateStruct, NgbModule } from '@ng-bootstrap/ng-bootstrap';

//para impresion
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-ReporteConsCombustible',
  imports: [AsyncPipe, NgbModule, FormsModule],
  templateUrl: './ReporteConsCombustible.html',
  styleUrl: './ReporteConsCombustible.css'
})
export class ReporteConsCombustible {

@ViewChild('dpInicio', { static: false }) dpInicio!: any;//A
@ViewChild('dpFin', { static: false }) dpFin!: any;//a

busquedaPor = '';
numPagina = 1;
tamPaginado = 5;
fechaInicio: NgbDateStruct | null = null;
fechaFin: NgbDateStruct | null = null;

////-------Servicios inyectados----////
public _consCombustibleService= inject(ConCombustibleService);
private _mensajeService = inject(MensajeService);

// Observables expuestos
reportesConsCombus$ = this._consCombustibleService.regMaquina$;
total$ = this._consCombustibleService.total$;
loading$ = this._consCombustibleService.loading$;

constructor(){}
   ngOnInit() {   
      this.cargarDatos();

    }

  // -------- Métodos cargar datos -------- //
  cargarDatos() {
  this._consCombustibleService.NumPagina = this.numPagina;
  this._consCombustibleService.TamPaginado = this.tamPaginado;
  this._consCombustibleService.BusquedaPor = this.busquedaPor;
  this._consCombustibleService.fechaInicio=this.fechaInicio;
  this._consCombustibleService.fechaFin=this.fechaFin;

    this._consCombustibleService.getRegistrosPaginadosConCombustible(
      this._consCombustibleService.NumPagina,
      this._consCombustibleService.TamPaginado,
      this._consCombustibleService.BusquedaPor,
      this._consCombustibleService.fechaInicio,
      this._consCombustibleService.fechaFin

    )   .pipe(take(1)) 
      .subscribe();
    }
  
      // Método para buscar
  onSearch(event: Event) {
    const term = (event.target as HTMLInputElement).value;
    this.busquedaPor = term; // actualizas propiedad local
    this._consCombustibleService.BusquedaPor = term; // sincronizas con el servicio
    this._consCombustibleService.NumPagina = 1;
    this.cargarDatos();
  }

  
  // Método para limpiar búsqueda
  clearSearch() {
    this.busquedaPor = '';
    this._consCombustibleService.BusquedaPor = '';
    this._consCombustibleService.NumPagina = 1;
    this.cargarDatos();
  }

  getNumeroItemSeguro(index: number): number {
  const pagina = this._consCombustibleService.NumPagina || 1;
  const porPagina = this._consCombustibleService.TamPaginado || 5;
  
  return ((pagina - 1) * porPagina) + index + 1;
}


formatDDMMYYYY(fecha: string | Date): string {
  const date = new Date(fecha); // convertir string a Date
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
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
      this._consCombustibleService.fechaInicio = null;
      this._consCombustibleService.fechaFin = null;
      this._consCombustibleService.NumPagina= 1;
      this.cargarDatos();
      return;
    }

    // Si solo uno de los campos está vacío, usamos la fecha que hay
    // o dejamos null para que el backend ignore ese filtro
    this._consCombustibleService.fechaInicio = hayFechaInicio ? this.fechaInicio : null;
    this._consCombustibleService.fechaFin = hayFechaFin ? this.fechaFin : null;

    this._consCombustibleService.NumPagina = 1;
    this.cargarDatos();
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



    onInputClear() {
    // Si ambos campos están vacíos, recarga la tabla completa
    if (!this.fechaInicio && !this.fechaFin) {
      this._consCombustibleService.fechaInicio = null;
      this._consCombustibleService.fechaFin = null;
      this._consCombustibleService.NumPagina= 1;
      this.cargarDatos();
    }
  }

  limpiarFecha() {
  // 🔹 Reinicia las variables locales
  this.fechaInicio = null;
  this.fechaFin = null;

  // 🔹 También reinicia las del servicio, para evitar filtros activos
  this._consCombustibleService.fechaInicio = null;
  this._consCombustibleService.fechaFin = null;

  // 🔹 Reinicia a la primera página
  this._consCombustibleService.NumPagina = 1;
  this.cargarDatos();
}

///////////////////////////
// Métodos para exportar //
///////////////////////////

// private buildFileName(ext = 'pdf'): string {
//   const now = new Date();
//   const dd = String(now.getDate()).padStart(2, '0');
//   const mm = String(now.getMonth() + 1).padStart(2, '0');
//   const yyyy = now.getFullYear();
//   return `Consumo Combustible ${dd}-${mm}-${yyyy}.${ext}`;
// }

// async exportarPDF(): Promise<void> {
//   try {
//     const response: any = await this.reportesConsCombus$.pipe(take(1)).toPromise();
//     const data = Array.isArray(response) ? response : response?.data ?? [];

//     if (!data || data.length === 0) {
//       this._mensajeService.info('No hay registros para exportar.');
//       return;
//     }

//     const doc = new jsPDF({
//       orientation: 'landscape',
//       unit: 'pt',
//       format: 'a4',
//     });

//     const head = [['#', 'Maquina', 'ID Asignación', 'Combustible', 'Cantidad', 'Fecha', 'Ruta', 'Observaciones']];
//     const rows = data.map((r: any, idx: number) => [
//       String(idx + 1),
//       String(r.nombreMaquina ?? ''),
//       String(r.id_asignacion_bien ?? ''),
//       String(r.nombreCombustible ?? ''),
//       `${String(r.cantidadAsignada ?? '')} ${String(r.unidad ?? '')}`.trim(),
//       this.formatDDMMYYYY(r.fecha ?? ''),
//       String(r.ruta ?? ''),
//       String(r.observaciones ?? ''),
//     ]);

//     doc.setFontSize(14);
//     doc.text('Reportes consumo combustible', 40, 40);

//     autoTable(doc, {
//       head,
//       body: rows,
//       startY: 60,
//       styles: { fontSize: 9, cellPadding: 4 },
//       headStyles: { fillColor: [40, 40, 40], textColor: 255 },
//       columnStyles: {
//         0: { cellWidth: 30 },
//         4: { cellWidth: 80 },
//         5: { cellWidth: 70 },
//       },
//       didDrawPage: (dataArg: any) => {
//         const page = (doc as any).getNumberOfPages();
//         doc.setFontSize(8);
//         doc.text(
//           `Página ${page}`,
//           doc.internal.pageSize.getWidth() - 60,
//           doc.internal.pageSize.getHeight() - 10
//         );
//       },
//     });

//     doc.save(this.buildFileName('pdf'));
//     this._mensajeService.exito('PDF generado correctamente.');
//   } catch (err) {
//     console.error('Error exportando PDF:', err);
//     this._mensajeService.error('Error al generar PDF.');
//   }
// }


// async exportarExcel(): Promise<void> {
//   try {
//     const data = await this.reportesConsCombus$.pipe(take(1)).toPromise();

//     if (!data || data.length === 0) {
//       this._mensajeService.info('No hay registros para exportar.');
//       return;
//     }

//     // import dinámico de sheetjs (xlsx)
//     const XLSX = await import('xlsx');

//     // Mapea los datos a un arreglo de objetos plano (columnas legibles como encabezados)
//     const worksheetData = data.map((r: any, idx: number) => ({
//       '#': ((this._consCombustibleService.NumPagina - 1) * (this._consCombustibleService.TamPaginado || 5)) + idx + 1,
//       'Maquina': r.nombreMaquina ?? '',
//       'ID Asignacion bien': r.id_asignacion_bien ?? '',
//       'Combustible': r.nombreCombustible ?? '',
//       'Cantidad': r.cantidadAsignada ?? '',
//       'Unidad': r.unidad ?? '',
//       'Fecha': this.formatDDMMYYYY(r.fecha ?? ''),
//       'Ruta': r.ruta ?? '',
//       'Observaciones': r.observaciones ?? ''
//     }));

//     // convertir a worksheet
//     const ws = XLSX.utils.json_to_sheet(worksheetData, { header: ['#','Maquina','ID Asignacion bien','Combustible','Cantidad','Unidad','Fecha','Ruta','Observaciones'] });

//     // ajustar anchos de columna simples (opcional)
//     const wsCols = [
//       { wch: 6 },  // #
//       { wch: 20 }, // Maquina
//       { wch: 16 }, // ID
//       { wch: 16 }, // Combustible
//       { wch: 12 }, // Cantidad
//       { wch: 8 },  // Unidad
//       { wch: 14 }, // Fecha
//       { wch: 30 }, // Ruta
//       { wch: 40 }  // Observaciones
//     ];
//     (ws as any)['!cols'] = wsCols;

//     // workbook
//     const wb = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(wb, ws, 'Consumo');

//     // escribir como arraybuffer
//     const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });

//     // crear blob y descargar
//     const blob = new Blob([wbout], { type: 'application/octet-stream' });

//     // descargar: usamos enlace temporal (no necesita file-saver)
//     const filename = this.buildFileName('xlsx');
//     const url = window.URL.createObjectURL(blob);
//     const a = document.createElement('a');
//     a.href = url;
//     a.download = filename;
//     document.body.appendChild(a);
//     a.click();
//     a.remove();
//     window.URL.revokeObjectURL(url);

//     this._mensajeService.exito('Excel generado correctamente.');

//   } catch (err) {
//     console.error('Error exportando Excel', err);
//     this._mensajeService.error('Error al generar Excel.');
//   }
// }


async exportarPDF(): Promise<void> {
  try {
    // ✅ Simple: tu servicio ya devuelve Promise
    const data: any = await this._consCombustibleService.getRegistrosFiltradosConCombustible(
      this.busquedaPor,
      this.fechaInicio,
      this.fechaFin
    );

    if (!data || data.length === 0) {
      this._mensajeService.info('No hay registros de consumo de combustible para exportar.');
      return;
    }

    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'pt',
      format: 'a4',
    });

    doc.setFontSize(14);
    doc.text('Reporte de Consumo de Combustible', 40, 40);

    const head = [['#', 'Máquina', 'ID Asignación', 'Combustible', 'Cantidad', 'Fecha', 'Ruta', 'Observaciones']];
    const body: any[] = [];

    data.forEach((r: any, i: number) => {
      body.push([
        String(i + 1),
        String(r.nombreMaquina ?? ''),
        String(r.id_asignacion_bien ?? ''),
        String(r.nombreCombustible ?? ''),
        `${String(r.cantidadAsignada ?? '')} ${String(r.unidad ?? '')}`.trim(),
        this.formatDDMMYYYY(r.fecha ?? ''),
        String(r.ruta ?? ''),
        String(r.observaciones ?? ''),
      ]);
    });

    autoTable(doc, {
      head,
      body,
      startY: 60,
      // ✅ Centrado como en el código de ejemplo
      styles: { fontSize: 9, cellPadding: 4, halign: 'center', valign: 'middle' },
      headStyles: { fillColor: [40, 40, 40], textColor: 255, halign: 'center' },
      columnStyles: {
        0: { cellWidth: 30 },
        1: { cellWidth: 90 },
        2: { cellWidth: 70 },
        3: { cellWidth: 80 },
        4: { cellWidth: 70 },
        5: { cellWidth: 70 },
        6: { cellWidth: 100 },
        7: { cellWidth: 120 },
      },
      didDrawPage: (dataArg: any) => {
        const pageNumber = dataArg.pageNumber;
        const totalPages = (doc as any).internal.getNumberOfPages();
        doc.setFontSize(8);
        doc.text(
          `Página ${pageNumber} de ${totalPages}`,
          doc.internal.pageSize.getWidth() - 100,
          doc.internal.pageSize.getHeight() - 10
        );
      },
    });

    doc.save(`Reporte_Consumo_Combustible_${new Date().toLocaleDateString('es-PE')}.pdf`);
    this._mensajeService.exito('PDF generado correctamente.');
  } catch (err) {
    console.error('Error exportando PDF:', err);
    this._mensajeService.error('Error al generar PDF.');
  }
}

async exportarExcel(): Promise<void> {
  try {
    // ✅ Igual: tu servicio ya devuelve Promise
    const data: any = await this._consCombustibleService.getRegistrosFiltradosConCombustible(
      this.busquedaPor,
      this.fechaInicio,
      this.fechaFin
    );

    if (!data || data.length === 0) {
      this._mensajeService.info('No hay registros de consumo de combustible para exportar.');
      return;
    }

    const exportData: any[] = [];
    
    data.forEach((r: any, i: number) => {
      exportData.push({
        '#': i + 1,
        'Máquina': r.nombreMaquina ?? '',
        'ID Asignación': r.id_asignacion_bien ?? '',
        'Combustible': r.nombreCombustible ?? '',
        'Cantidad': r.cantidadAsignada ?? '',
        'Unidad': r.unidad ?? '',
        'Fecha': this.formatDDMMYYYY(r.fecha ?? ''),
        'Ruta': r.ruta ?? '',
        'Observaciones': r.observaciones ?? '',
      });
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);

    // ✅ Ajuste automático de ancho de columnas como en el código de ejemplo
    const colWidths = Object.keys(exportData[0]).map((key) => {
      const maxLen = Math.max(
        key.length,
        ...exportData.map((row) => String(row[key] ?? '').length)
      );
      return { wch: Math.min(maxLen + 5, 60) };
    });
    worksheet['!cols'] = colWidths;

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Consumo Combustible');

    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8',
    });

    const nombreArchivo = `Reporte_Consumo_Combustible_${new Date().toLocaleDateString('es-PE')}.xlsx`;
    saveAs(blob, nombreArchivo);

    this._mensajeService.exito('Excel generado correctamente.');
  } catch (err) {
    console.error('Error exportando Excel:', err);
    this._mensajeService.error('Error al generar Excel.');
  }
}




}
