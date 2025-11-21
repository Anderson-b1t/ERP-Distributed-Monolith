import { environment } from '@/src/environments/environment';
import { Component, inject, ViewChild } from '@angular/core';
import { MensajeService } from '../../services/eventos.service';
import { NgbDateStruct, NgbModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { take } from 'rxjs';
import { MantenimientoService } from '../../services/mantenimiento.service';

//para impresion
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-TablaMantenimiento',
  imports: [AsyncPipe, NgbModule, FormsModule],
  templateUrl: './TablaMantenimiento.html',
  styleUrl: './TablaMantenimiento.css'
})
export class TablaMantenimiento {
  @ViewChild('dpInicio', { static: false }) dpInicio!: any;
  @ViewChild('dpFin', { static: false }) dpFin!: any;

  fechaInicio: NgbDateStruct | null = null;
  fechaFin: NgbDateStruct | null = null;

  // 🔢 Control de datos y paginación
  busquedaPor = '';
  numPagina = 1;
  tamPaginado = 5;

  // 🧠 Servicios inyectados
  private _servicioMantenimiento= inject(MantenimientoService);
  private _servicioMensaje = inject(MensajeService);

  // 🔄 Observables
  mantenimientos$ = this._servicioMantenimiento.mantenimientos$;
  total$ = this._servicioMantenimiento.total$;
  loading$ = this._servicioMantenimiento.loading$;

  constructor() { }

  ngOnInit() {
    this.cargarDatos();
  }


  // ==========================================================
  // 🔍 CARGA Y BÚSQUEDA DE DATOS
  // ==========================================================

  cargarDatos() {

    this._servicioMantenimiento.NumPagina = this.numPagina;
    this._servicioMantenimiento.TamPaginado = this.tamPaginado;
    this._servicioMantenimiento.BusquedaPor = this.busquedaPor;
    this._servicioMantenimiento.fechaInicio=this.fechaInicio;
    this._servicioMantenimiento.fechaFin=this.fechaFin;

    this._servicioMantenimiento.getRegistrosPaginadosMantenimiento(
      this.numPagina,
      this.tamPaginado,
      this.busquedaPor,
      this.fechaInicio,
      this.fechaFin

    ).pipe(take(1)) 
      .subscribe({next: () => {},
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
    this._servicioMantenimiento.NumPagina = 1;
    this.cargarDatos();
  }
  clearSearch(): void {
    if (!this.busquedaPor) return;
    this.busquedaPor = '';
    this.numPagina = 1;
    this._servicioMantenimiento.BusquedaPor = '';
    this._servicioMantenimiento.NumPagina = 1;
    this.cargarDatos();
  }
  onPageSizeChange(): void {
    this.numPagina = 1;
    this._servicioMantenimiento.TamPaginado = this.tamPaginado;
    this._servicioMantenimiento.NumPagina = 1;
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
      this._servicioMantenimiento.fechaInicio = null;
      this._servicioMantenimiento.fechaFin = null;
      this._servicioMantenimiento.NumPagina= 1;
      this.cargarDatos();
      return;
    }

    // Si solo uno de los campos está vacío, usamos la fecha que hay
    // o dejamos null para que el backend ignore ese filtro
    this._servicioMantenimiento.fechaInicio = hayFechaInicio ? this.fechaInicio : null;
    this._servicioMantenimiento.fechaFin = hayFechaFin ? this.fechaFin : null;

    this._servicioMantenimiento.NumPagina = 1;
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
      this._servicioMantenimiento.fechaInicio = null;
      this._servicioMantenimiento.fechaFin = null;
      this._servicioMantenimiento.NumPagina= 1;
      this.cargarDatos();
    }
  }

  limpiarFecha() {
    // 🔹 Reinicia las variables locales
    this.fechaInicio = null;
    this.fechaFin = null;

    // 🔹 También reinicia las del servicio, para evitar filtros activos
    this._servicioMantenimiento.fechaInicio = null;
    this._servicioMantenimiento.fechaFin = null;

    // 🔹 Reinicia a la primera página
    this._servicioMantenimiento.NumPagina = 1;
    this.cargarDatos();
  }
  ///////////////////////////
  // Métodos para exportar //
  ///////////////////////////
  async exportarPDF(): Promise<void> {
    try {
      // ✅ Simple: tu servicio ya devuelve Promise
      const data: any = await this._servicioMantenimiento.getRegistrosFiltradosMantenimiento(
        this.busquedaPor,
        this.fechaInicio,
        this.fechaFin
      );

      if (!data || data.length === 0) {
        this._servicioMensaje.info('No hay mantenimientos para exportar.');
        return;
      }

      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'pt',
        format: 'a4',
      });

      doc.setFontSize(14);
      doc.text('Reporte de Mantenimientos', 40, 40);

      const head = [['#', 'Máquina', 'Fecha', 'Tipo', 'Descripción', 'Responsable', 'Repuesto', 'Cantidad']];
      const body: any[] = [];

      data.forEach((r: any, i: number) => {
        if (r.detalles && r.detalles.length > 0) {
          r.detalles.forEach((d: any, j: number) => {
            body.push([
              j === 0 ? String(i + 1) : '',
              j === 0 ? String(r.nombreMaquina ?? '') : '',
              j === 0 ? this.formatDDMMYYYY(r.fecha ?? '') : '',
              j === 0 ? String(r.tipo ?? '') : '',
              j === 0 ? String(r.descripcion ?? '') : '',
              j === 0 ? String(r.nombreResponsable ?? '') : '',
              String(d.nombreRepuesto ?? ''),
              String(d.cantidad ?? ''),
            ]);
          });
        } else {
          body.push([
            String(i + 1),
            String(r.nombreMaquina ?? ''),
            this.formatDDMMYYYY(r.fecha ?? ''),
            String(r.tipo ?? ''),
            String(r.descripcion ?? ''),
            String(r.nombreResponsable ?? ''),
            '—',
            '—',
          ]);
        }
      });

      autoTable(doc, {
        head,
        body,
        startY: 60,
        // styles: { fontSize: 9, cellPadding: 4 },
        // headStyles: { fillColor: [40, 40, 40], textColor: 255 },

        //centrado  
        styles: { fontSize: 9, cellPadding: 4, halign: 'center', valign: 'middle' },
        headStyles: { fillColor: [40, 40, 40], textColor: 255, halign: 'center' },
        columnStyles: {
          0: { cellWidth: 25 },
          1: { cellWidth: 90 },
          2: { cellWidth: 60 },
          3: { cellWidth: 70 },
          4: { cellWidth: 120 },
          5: { cellWidth: 90 },
          6: { cellWidth: 130 },
          7: { cellWidth: 50 },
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

      doc.save(`Reporte_Mantenimientos_${new Date().toLocaleDateString('es-PE')}.pdf`);
      this._servicioMensaje.exito('PDF generado correctamente.');
    } catch (err) {
      console.error('Error exportando PDF:', err);
      this._servicioMensaje.error('Error al generar PDF.');
    }
  }
  async exportarExcel(): Promise<void> {
    try {
      // ✅ Igual: tu servicio ya devuelve Promise
      const data: any = await this._servicioMantenimiento.getRegistrosFiltradosMantenimiento(
        this.busquedaPor,
        this.fechaInicio,
        this.fechaFin
      );

      if (!data || data.length === 0) {
        this._servicioMensaje.info('No hay mantenimientos para exportar.');
        return;
      }

      const exportData: any[] = [];
      data.forEach((r: any, i: number) => {
        if (r.detalles && r.detalles.length > 0) {
          r.detalles.forEach((d: any, j: number) => {
            exportData.push({
              '#': j === 0 ? i + 1 : '',
              'Máquina': j === 0 ? r.nombreMaquina ?? '' : '',
              'Fecha': j === 0 ? this.formatDDMMYYYY(r.fecha ?? '') : '',
              'Tipo': j === 0 ? r.tipo ?? '' : '',
              'Descripción': j === 0 ? r.descripcion ?? '' : '',
              'Responsable': j === 0 ? r.nombreResponsable ?? '' : '',
              'Repuesto': d.nombreRepuesto ?? '',
              'Cantidad': d.cantidad ?? '',
            });
          });
        } else {
          exportData.push({
            '#': i + 1,
            'Máquina': r.nombreMaquina ?? '',
            'Fecha': this.formatDDMMYYYY(r.fecha ?? ''),
            'Tipo': r.tipo ?? '',
            'Descripción': r.descripcion ?? '',
            'Responsable': r.nombreResponsable ?? '',
            'Repuesto': '—',
            'Cantidad': '—',
          });
        }
      });

      const worksheet = XLSX.utils.json_to_sheet(exportData);

      // ✅ Ajuste automático de ancho de columnas
      const colWidths = Object.keys(exportData[0]).map((key) => {
        const maxLen = Math.max(
          key.length,
          ...exportData.map((row) => String(row[key] ?? '').length)
        );
        return { wch: Math.min(maxLen + 5, 60) };
      });
      worksheet['!cols'] = colWidths;

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Mantenimientos');

      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([excelBuffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8',
      });

      const nombreArchivo = `Reporte_Mantenimientos_${new Date().toLocaleDateString('es-PE')}.xlsx`;
      saveAs(blob, nombreArchivo);

      this._servicioMensaje.exito('Excel generado correctamente.');
    } catch (err) {
      console.error('Error exportando Excel:', err);
      this._servicioMensaje.error('Error al generar Excel.');
    }
  }



}

