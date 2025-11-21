import { AsyncPipe } from '@angular/common';
import { Component, inject, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgbDateStruct, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { take } from 'rxjs';
import { AsignacionMaquinaService} from '../../services/AsignacionMaquina.service';
import { MensajeService } from '../../services/eventos.service';


//para impresion
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';



@Component({
  selector: 'app-RepoAsignacionMaquina',
  imports: [AsyncPipe, NgbModule, FormsModule],
  templateUrl: './RepoAsignacionMaquina.html',
  styleUrl: './RepoAsignacionMaquina.css'
})
export class ReporteAsigMaquina {
  @ViewChild('dpInicio', { static: false }) dpInicio!: any;
  @ViewChild('dpFin', { static: false }) dpFin!: any;

  fechaInicio: NgbDateStruct | null = null;
  fechaFin: NgbDateStruct | null = null;

  // 🔢 Control de datos y paginación  
  busquedaPor = '';
  numPagina = 1;
  tamPaginado = 5;


  // 🧠 Servicios inyectados
  public _historialAsignacionMaquinaService= inject(AsignacionMaquinaService);
  private _mensajeService = inject(MensajeService);

  // 🔄 Observables
  reportesAsignacionMaquina$ = this._historialAsignacionMaquinaService.regMaquina$;
  total$ = this._historialAsignacionMaquinaService.total$;
  loading$ = this._historialAsignacionMaquinaService.loading$;

  constructor(){}
  ngOnInit() {   
    this.cargarDatos();

  }

  // ==========================================================
  // 🔍 CARGA Y BÚSQUEDA DE DATOS
  // ==========================================================

  cargarDatos() {
    this._historialAsignacionMaquinaService.NumPagina = this.numPagina;
    this._historialAsignacionMaquinaService.TamPaginado = this.tamPaginado;
    this._historialAsignacionMaquinaService.BusquedaPor = this.busquedaPor;
    this._historialAsignacionMaquinaService.fechaInicio=this.fechaInicio;
    this._historialAsignacionMaquinaService.fechaFin=this.fechaFin;

      this._historialAsignacionMaquinaService.getRegistrosPaginadosRegistroAsignacionMaquina(
        this.numPagina,
        this.tamPaginado,
        this.busquedaPor,
        this.fechaInicio,
        this.fechaFin

      )   .pipe(take(1)) 
        .subscribe({next: () => {
          // Nada que asignar aquí: el servicio ya actualiza ListPagMaquina y total$
          // Pero dejamos la suscripción para capturar errores si los hay.
        },
        error: (err) => {
          console.error('Error al registro de consumo combustible:', err);
        }
      });
    }
  
  onSearch(event: Event): void {
    const term = (event.target as HTMLInputElement).value?.trim() ?? '';
    if (term === this.busquedaPor) return; // evita recargas innecesarias
    this.busquedaPor = term;
    this.numPagina = 1;                      // ir a la página 1 al buscar
    this._historialAsignacionMaquinaService.NumPagina = 1;
    this.cargarDatos();
  }
  
  clearSearch(): void {
    if (!this.busquedaPor) return;
    this.busquedaPor = '';
    this.numPagina = 1;
    this._historialAsignacionMaquinaService.BusquedaPor = '';
    this._historialAsignacionMaquinaService.NumPagina = 1;
    this.cargarDatos();
  }
  onPageSizeChange(): void {
    this.numPagina = 1;
    this._historialAsignacionMaquinaService.TamPaginado = this.tamPaginado;
    this._historialAsignacionMaquinaService.NumPagina = 1;
    this.cargarDatos();
  }

  // ==========================================================
  // 🔢 UTILIDADES
  // ==========================================================
  getNumeroItemSeguro(index: number): number {
    const pagina = this.numPagina || 1;          
    const porPagina = this.tamPaginado || 5;
    return ((pagina - 1) * porPagina) + index + 1;
  }


  formatDDMMYYYY(fecha: string | Date | null): string {
    if (!fecha) return 'Pendiente';
    const date = new Date(fecha);
    if (isNaN(date.getTime())) return 'Pendiente';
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
      this._historialAsignacionMaquinaService.fechaInicio = null;
      this._historialAsignacionMaquinaService.fechaFin = null;
      this._historialAsignacionMaquinaService.NumPagina= 1;
      this.cargarDatos();
      return;
    }

    // Si solo uno de los campos está vacío, usamos la fecha que hay
    // o dejamos null para que el backend ignore ese filtro
    this._historialAsignacionMaquinaService.fechaInicio = hayFechaInicio ? this.fechaInicio : null;
    this._historialAsignacionMaquinaService.fechaFin = hayFechaFin ? this.fechaFin : null;

    this._historialAsignacionMaquinaService.NumPagina = 1;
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
      this._historialAsignacionMaquinaService.fechaInicio = null;
      this._historialAsignacionMaquinaService.fechaFin = null;
      this._historialAsignacionMaquinaService.NumPagina= 1;
      this.cargarDatos();
    }
  }

  limpiarFecha() {
  // 🔹 Reinicia las variables locales
  this.fechaInicio = null;
  this.fechaFin = null;

  // 🔹 También reinicia las del servicio, para evitar filtros activos
  this._historialAsignacionMaquinaService.fechaInicio = null;
  this._historialAsignacionMaquinaService.fechaFin = null;

  // 🔹 Reinicia a la primera página
  this._historialAsignacionMaquinaService.NumPagina = 1;
  this.cargarDatos();
}

///////////////////////////
// Métodos para exportar //
///////////////////////////



// async exportarPDF(): Promise<void> {
//   try {
//     // ✅ Simple: tu servicio ya devuelve Promise
//     const data: any = await this._historialAsignacionMaquinaService.getRegistrosFiltradosMaquinasAsignadas(
//       this.busquedaPor,
//       this.fechaInicio,
//       this.fechaFin
//     );

//     if (!data || data.length === 0) {
//       this._mensajeService.info('No hay registros de consumo asiganacion de maquinas.');
//       return;
//     }

//     const doc = new jsPDF({
//       orientation: 'landscape',
//       unit: 'pt',
//       format: 'a4',
//     });

//     doc.setFontSize(14);
//     doc.text('Reporte de asigancion de maquinas', 40, 40);

//     const head = [['#', 'Máquina', 'Responsable/Máquina', 'Almacén', 'Fecha asignación', 'Fecha devolución','Observaciones']];
//     const body: any[] = [];

//     data.forEach((r: any, i: number) => {
//       body.push([
//         String(i + 1),
//         String(r.nombreBien ?? ''),
//         String(r.nombreEmpleado ?? ''),
//         String(r.nombreAlmacen ?? ''),
//         this.formatDDMMYYYY(r.fechaAsignacion ?? ''),
//         this.formatDDMMYYYY(r.fechaDevolucion ?? ''),
//         String(r.observacion ?? '')
//       ]);
//     });


    

//     autoTable(doc, {
//       head,
//       body,
//       startY: 60,
//       // ✅ Centrado como en el código de ejemplo
//       styles: { fontSize: 9, cellPadding: 4, halign: 'center', valign: 'middle' },
//       headStyles: { fillColor: [40, 40, 40], textColor: 255, halign: 'center' },
//       columnStyles: {
//         0: { cellWidth: 30 },
//         1: { cellWidth: 90 },
//         2: { cellWidth: 70 },
//         3: { cellWidth: 80 },
//         4: { cellWidth: 70 },
//         5: { cellWidth: 70 },
//         6: { cellWidth: 100 },
//         7: { cellWidth: 120 },
//       },
//       didDrawPage: (dataArg: any) => {
//         const pageNumber = dataArg.pageNumber;
//         const totalPages = (doc as any).internal.getNumberOfPages();
//         doc.setFontSize(8);
//         doc.text(
//           `Página ${pageNumber} de ${totalPages}`,
//           doc.internal.pageSize.getWidth() - 100,
//           doc.internal.pageSize.getHeight() - 10
//         );
//       },
//     });

//     doc.save(`Reporte_Asignacion_Maquinaria_${new Date().toLocaleDateString('es-PE')}.pdf`);
//     this._mensajeService.exito('PDF generado correctamente.');
//   } catch (err) {
//     console.error('Error exportando PDF:', err);
//     this._mensajeService.error('Error al generar PDF.');
//   }
// }



async exportarPDF(): Promise<void> {
  try {
    const data: any = await this._historialAsignacionMaquinaService.getRegistrosFiltradosMaquinasAsignadas(
      this.busquedaPor,
      this.fechaInicio,
      this.fechaFin
    );

    if (!data || data.length === 0) {
      this._mensajeService.info('No hay registros para exportar.');
      return;
    }

    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'pt',
      format: 'a4',
    });

    const pageWidth = doc.internal.pageSize.getWidth();

    // 📘 Título según APA 7
    doc.setFont('Times', 'bold');
    doc.setFontSize(12);
    doc.text('Tabla 1', pageWidth / 2, 50, { align: 'center' });

    doc.setFont('Times', 'italic');
    doc.setFontSize(12);
    doc.text('Reporte de asignación de máquinas', pageWidth / 2, 70, { align: 'center' });

    const head = [['#', 'Máquina', 'Responsable', 'Almacén', 'Fecha asignación', 'Fecha devolución', 'Observaciones']];
    const body = data.map((r: any, i: number) => [
      String(i + 1),
      r.nombreBien ?? '',
      r.nombreEmpleado ?? '',
      r.nombreAlmacen ?? '',
      this.formatDDMMYYYY(r.fechaAsignacion ?? ''),
      this.formatDDMMYYYY(r.fechaDevolucion ?? ''),
      r.observacion ?? '',
    ]);

    // 🧾 Tabla estilo APA 7
    // autoTable(doc, {
    //   startY: 90,
    //   head,
    //   body,
    //   theme: 'plain', // sin bordes verticales
    //   tableWidth: 'auto',
    //   margin: { left: 40, right: 40 },
    //   styles: {
    //     font: 'Times',
    //     fontSize: 11,
    //     lineColor: [0, 0, 0],
    //     lineWidth: 0.5,
    //     halign: 'center',
    //     valign: 'middle',
    //   },
    //   headStyles: {
    //     fillColor: false,
    //     textColor: [0, 0, 0],
    //     fontStyle: 'bold',
    //     lineWidth: 0.5,
    //     lineColor: [0, 0, 0],
    //   },
    //   // solo líneas horizontales al inicio, después del header y al final
    //   didDrawCell: (data) => {
    //     if (data.row.index === -1 || data.row.index === body.length - 1) {
    //       doc.setDrawColor(0);
    //       doc.setLineWidth(0.5);
    //     }
    //   },
    // });

    autoTable(doc, {
  startY: 90,
  head,
  body,
  theme: 'plain', // sin bordes verticales
  margin: { left: 40, right: 40 },
  tableWidth: doc.internal.pageSize.getWidth() - 80, // ✅ ocupar casi todo el ancho
  styles: {
    font: 'Times',
    fontSize: 11,
    lineColor: [0, 0, 0],
    lineWidth: 0.5,
    halign: 'center',
    valign: 'middle',
  },
  headStyles: {
    fillColor: false,
    textColor: [0, 0, 0],
    fontStyle: 'bold',
    lineWidth: 0.5,
    lineColor: [0, 0, 0],
  },
});


    // 📝 Nota APA 7 (opcional)
    const finalY = (doc as any).lastAutoTable.finalY + 20;
    doc.setFont('Times', 'normal');
    doc.setFontSize(10);
    doc.text('Nota. Este reporte muestra las asignaciones activas y devueltas de maquinaria registradas en el sistema.', 40, finalY);

    doc.save(`Reporte_Asignacion_Maquinas_APA7_${new Date().toLocaleDateString('es-PE')}.pdf`);
    this._mensajeService.exito('PDF generado en formato APA 7 correctamente.');
  } catch (err) {
    console.error('Error exportando PDF:', err);
    this._mensajeService.error('Error al generar PDF.');
  }
}


async exportarExcel(): Promise<void> {
  try {
    // ✅ Igual: tu servicio ya devuelve Promise
    const data: any = await this._historialAsignacionMaquinaService.getRegistrosFiltradosMaquinasAsignadas(
      this.busquedaPor,
      this.fechaInicio,
      this.fechaFin
    );

    if (!data || data.length === 0) {
      this._mensajeService.info('No hay registros de asigancion de maquinas para exportar.');
      return;
    }

    const exportData: any[] = [];
    
    data.forEach((r: any, i: number) => {
      exportData.push({
        '#': i + 1,
        'Máquina': r.nombreBien ?? '',
        'Responsable/Máquina': r.nombreEmpleado ?? '',
        'Almacén': r.nombreAlmacen ?? '',
        'Fecha asignación': this.formatDDMMYYYY(r.fechaAsignacion ?? ''),
        'Fecha devolución': this.formatDDMMYYYY(r.fechaDevolucion ?? ''),
        'Observaciones': r.observacion ?? '',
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
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Reportes de asignacion de maquinas');

    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8',
    });

    const nombreArchivo = `Reporte_Asignacion_Maquinas_${new Date().toLocaleDateString('es-PE')}.xlsx`;
    saveAs(blob, nombreArchivo);

    this._mensajeService.exito('Excel generado correctamente.');
  } catch (err) {
    console.error('Error exportando Excel:', err);
    this._mensajeService.error('Error al generar Excel.');
  }
}




}