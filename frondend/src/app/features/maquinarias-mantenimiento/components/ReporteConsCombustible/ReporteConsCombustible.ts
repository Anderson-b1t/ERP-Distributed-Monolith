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

  fechaInicio: NgbDateStruct | null = null;
  fechaFin: NgbDateStruct | null = null;

  // 🔢 Control de datos y paginación
  busquedaPor = '';
  numPagina = 1;
  tamPaginado = 5;

  // 🧠 Servicios inyectados
  public _consCombustibleService= inject(ConCombustibleService);
  private _mensajeService = inject(MensajeService);

  // 🔄 Observables
  reportesConsCombus$ = this._consCombustibleService.regMaquina$;
  total$ = this._consCombustibleService.total$;
  loading$ = this._consCombustibleService.loading$;

  constructor(){}
  ngOnInit() {   
        this.cargarDatos();
  }


  // ==========================================================
  // 🔍 CARGA Y BÚSQUEDA DE DATOS
  // ==========================================================

  cargarDatos() {
    this._consCombustibleService.NumPagina = this.numPagina;
    this._consCombustibleService.TamPaginado = this.tamPaginado;
    this._consCombustibleService.BusquedaPor = this.busquedaPor;
    this._consCombustibleService.fechaInicio=this.fechaInicio;
    this._consCombustibleService.fechaFin=this.fechaFin;

      this._consCombustibleService.getRegistrosPaginadosConCombustible(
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
    this._consCombustibleService.NumPagina = 1;
    this.cargarDatos();
  }

  Eliminar(id:number){

  }
  Detalles(id:number){

  }

  clearSearch(): void {
    if (!this.busquedaPor) return;
    this.busquedaPor = '';
    this.numPagina = 1;
    this._consCombustibleService.BusquedaPor = '';
    this._consCombustibleService.NumPagina = 1;
    this.cargarDatos();
  }
  onPageSizeChange(): void {
    this.numPagina = 1;
    this._consCombustibleService.TamPaginado = this.tamPaginado;
    this._consCombustibleService.NumPagina = 1;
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

      const head = [['#', 'Máquina', 'Responsable/Maquina', 'Combustible', 'Cantidad', 'Fecha', 'Ruta', 'Observaciones']];
      const body: any[] = [];

      data.forEach((r: any, i: number) => {
        body.push([
          String(i + 1),
          String(r.nombreMaquina ?? ''),
          String(r.nombreEmpleadoActual ?? ''),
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
          'Responsable/Maquina': r.nombreEmpleadoActual ?? '',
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
