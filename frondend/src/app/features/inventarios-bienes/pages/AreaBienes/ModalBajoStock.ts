import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { RecepcionBinesDto } from 'src/app/features/inventarios-bienes/Dto/RecepcionBinesDto';
import { MensajeService } from '../../services/eventos.service';
import { StockService } from '../../services/stock.service';
import { StockDto } from '../../Dto/StockDto';
import { Modalactualizarbien } from './almacen/modalactualizarbien/modalactualizarbien';
import { ChangeDetectorRef } from '@angular/core';
import { RecepcionBienesService } from '../../services/RecepcionBienes.service';
import { utils, write } from 'xlsx';
import { saveAs } from 'file-saver';
import pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';
import { ModalEnviarWhatsAppComponent } from './ModalenviaWhat';


(pdfMake as any).vfs = (pdfFonts as any).default?.vfs;





@Component({
  selector: 'app-modal-bajo-stock',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="modal-header bg-danger text-white">
      <h5 class="modal-title">Productos con Stock Bajo</h5>
      <button
        type="button"
        class="btn-close btn-close-white"
        aria-label="Close"
        (click)="activeModal.dismiss()"
      ></button>
    </div>
    <div class="modal-body" *ngIf="bienesBajoStock.length > 0; else noItems">
      <div class="table-responsive">
        <table class="table table-striped table-alerta">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Codigo</th>
              <th>Categoría</th>
              <th>Cantidad</th>
              <th>Agregar Stocks</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let bien of bienesBajoStock; let i = index">
              <td>{{ bien.nombre }}</td>
              <td>{{ bien.codigo }}</td>
              <td>{{ bien.categoriaNombre }}</td>
              <td>{{ bien.cantidadTotal }}</td>
              <td>
                <button
                  class="btn btn-success btn-sm"
                  title="Agregar Stock"
                  (click)="abrirModalActualizarStock(bien, i)"
                >
                  <i class="fa-solid fa-boxes-stacked me-1"></i> Agregar
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <ng-template #noItems>
      <div class="text-center p-3">
        <p>No hay productos con stock bajo.</p>
      </div>
    </ng-template>

    <div class="modal-footer">
      <div class="btn-group">
        <button
          type="button"
          class="btn btn-success dropdown-toggle"
          data-bs-toggle="dropdown"
          aria-expanded="false"
        >
          ⬇️ Descargar
        </button>
        <ul class="dropdown-menu">
          <li>
            <a class="dropdown-item" (click)="descargarLista()">📊 Excel</a>
          </li>
          <li>
            <a class="dropdown-item" (click)="descargarPDF()">📄 PDF</a>
          </li>
        </ul>
      </div>

    
    </div>
  `,
  styles: [
    `
      .modal-body {
        max-height: 60vh;
        overflow-y: auto;
        padding: 1rem;
        background-color: #fff5f5;
      }

      .table-alerta {
        width: 100%;
        border-collapse: collapse;
        border: 1px solid #ffcccc;
      }

      .table-alerta thead th {
        background-color: #ffe599;
        color: #b22222;
        padding: 0.5rem 0.75rem;
        text-align: left;
        border-bottom: 2px solid #b22222;
      }

      .table-alerta tbody td {
        padding: 0.5rem 0.75rem;
        white-space: nowrap;
        border-bottom: 1px solid #ffcccc;
      }

      .table-alerta tbody tr:nth-child(even) {
        background-color: #ffdcdc;
      }

      @media (max-width: 576px) {
        .modal-content {
          font-size: 0.9rem;
        }
        th,
        td {
          padding: 0.35rem 0.5rem;
        }
      }
    `,
  ],
})
export class ModalBajoStock {
  @Input() bienesBajoStock: RecepcionBinesDto[] = [];
  @Output() stockActualizado = new EventEmitter<StockDto>();

  private _StockServicio = inject(StockService);
  private _mensajeService = inject(MensajeService);
  private modalService = inject(NgbModal);
  private _Recepcion = inject(RecepcionBienesService);
  constructor(
    public activeModal: NgbActiveModal,
    private cdr: ChangeDetectorRef,
    
  ) {}
abrirModalActualizarStock(bien: RecepcionBinesDto, index: number) {
  this._StockServicio.getByBienId(bien.id_Bienes).subscribe({
    next: (resp: any) => {
      let stock: StockDto;

      if (!resp || resp.success === false) {
        // Crear stock inicial
        stock = {
          id_Stock: 0,
          id_Bienes: bien.id_Bienes,
          id_Almacen: bien.idAlmacen ?? 1,
          cantidad: 0,
          fecha: new Date().toISOString(),
          tipo_movimiento: 'Ingreso Stock',
          precioUnitario: 0,      // inicializamos en 0
          observacion: '',         // inicializamos vacía
        };

        this._StockServicio.createStock(stock).subscribe((creado: any) => {
          stock.id_Stock = creado.id_Stock ?? 0;
          stock.cantidad = creado.cantidad ?? 0;
          stock.precioUnitario = creado.precioUnitario ?? 0;
          stock.observacion = creado.observacion ?? '';
          this.abrirModalModalactualizar(stock, bien, index);
        });
      } else {
        // Stock existente → aseguramos valores válidos
        stock = {
          ...resp,
          precioUnitario: resp.precioUnitario ?? 0,
          observacion: resp.observacion ?? '',
        };
        this.abrirModalModalactualizar(stock, bien, index);
      }
    },
    error: () => this._mensajeService.error('Error al consultar stock ❌'),
  });
}

  private abrirModalModalactualizar(stock: StockDto, bien: RecepcionBinesDto, index: number) {
    const modalRef = this.modalService.open(Modalactualizarbien, {
      size: 'md',
      backdrop: 'static',
    });
    modalRef.componentInstance.bien = stock;

    modalRef.result.then((dto: StockDto) => {
      if (!dto) return;

      this._StockServicio.updateStock(dto.id_Stock, dto).subscribe({
        next: (actualizado) => {
          // Actualiza cantidad local
          bien.cantidadTotal = actualizado.Cantidad ?? 0;

          // Emitir el stock actualizado al padre

          // Opcional: eliminar de la lista de stock bajo
          this.bienesBajoStock.splice(index, 1);
          this.cdr.detectChanges();

          this._Recepcion.emitirRecarga();
          this._Recepcion.getStockBajo();

          this._mensajeService.exito('Stock actualizado correctamente ✅');
        },
        error: () => this._mensajeService.error('No se pudo actualizar el stock ❌'),
      });
    });
  }

 descargarLista() {
  if (!this.bienesBajoStock || this.bienesBajoStock.length === 0) {
    return;
  }

  // Datos que quieres exportar
  const datos = this.bienesBajoStock.map((bien) => ({
    Nombre: bien.nombre,
    Codigo: bien.codigo,
    Categoría: bien.categoriaNombre,
    Cantidad: bien.cantidadTotal,
  }));

  // Crear hoja vacía
  const worksheet = utils.json_to_sheet([]);

  // Insertar título en la primera fila
  utils.sheet_add_aoa(worksheet, [["LISTA DE PRODUCTOS CON STOCK BAJO"]], { origin: "A1" });

  // Insertar datos desde la fila 3 (deja fila 2 vacía)
  utils.sheet_add_json(worksheet, datos, { origin: "A3", skipHeader: false });

  // Crear libro
  const workbook = {
    Sheets: { 'Stock Bajo': worksheet },
    SheetNames: ['Stock Bajo'],
  };

  // Generar archivo binario
  const excelBuffer: ArrayBuffer = write(workbook, { bookType: 'xlsx', type: 'array' });

  // Descargar
  const data = new Blob([excelBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });

  saveAs(data, `Stock_Bajo_${new Date().toISOString().split('T')[0]}.xlsx`);
}


descargarPDF() {
  if (!this.bienesBajoStock || this.bienesBajoStock.length === 0) {
    return;
  }

  // Cabecera de la tabla
  const body = [
    [
      { text: 'Nombre', bold: true, fillColor: '#ffe599', color: '#b22222' },
      { text: 'Codigo', bold: true, fillColor: '#ffe599', color: '#b22222' },
      { text: 'Categoría', bold: true, fillColor: '#ffe599', color: '#b22222' },
      { text: 'Cantidad', bold: true, fillColor: '#ffe599', color: '#b22222' },
    ],
    ...this.bienesBajoStock.map((bien) => [
      bien.nombre,
      bien.codigo,
      bien.categoriaNombre,
      bien.cantidadTotal.toString(),
    ]),
  ];

const docDefinition: any = {
  content: [
    {
      table: {
        widths: ['*'],
        body: [
          [
            {
              text: 'LISTA DE PRODUCTOS CON STOCK BAJO',
              style: 'title',
              alignment: 'center',
              fillColor: '#dc3545', // fondo rojo
              color: 'white',       // texto blanco
              bold: true,
              fontSize: 16,
              margin: [0, 5, 0, 5],
            },
          ],
        ],
      },
      layout: 'noBorders', // para que no se vea el borde de la tabla
      margin: [0, 0, 0, 10],
    },
    {
      table: {
        widths: ['*', 'auto', '*', 'auto'],
        body: body,
      },
    },
  ],
};


  pdfMake
    .createPdf(docDefinition)
    .download(`Stock_Bajo_${new Date().toISOString().split('T')[0]}.pdf`);
}



  
}
