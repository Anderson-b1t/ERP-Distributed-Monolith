import { ChangeDetectorRef, Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { BienesCampamentosDto } from '../../../Dto/BienesCampamentosDto';
import { PedidosBienesService } from '../../../services/PedidosBienes.service';
import { AuthService } from '@/src/app/features/Aut/services/Auth.service';
import { RecepcionEventService } from '../../../services/RecepcionEvent.service';
import { MensajeService } from '@/src/app/core/services/eventos.service';
import { ModalCrearPedido } from './ModalEnviarPedido/ModalPedido';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-ModalBajoStockCampamento',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="modal-header bg-danger text-white">
      <h5 class="modal-title">Productos con Stock Bajo</h5>
      <button
        type="button"
        class="btn-close btn-close-white"
        (click)="activeModal.dismiss()"
      ></button>
    </div>

    <div class="modal-body" *ngIf="bienesBajoStock.length > 0; else noItems">
      <div class="table-responsive">
        <table class="table table-striped table-alerta">
          <thead>
            <tr>
              <th>#</th>
              <th>Nombre</th>
              <th>Codigo</th>
              <th>Categoría</th>
              <th>Cantidad</th>
              <th>Pedir</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let bien of bienesBajoStock; let i = index">
              <th scope="row">{{ i + 1 }}</th>
              <td>{{ bien.nombre }}</td>
              <td>{{ bien.codigo }}</td>
              <td>{{ bien.categoriaNombre }}</td>
              <td>{{ bien.cantidadTotal }}</td>
              <td>
                <button
                  class="btn btn-success btn-sm"
                  (click)="abrirModalPedido(bien)"
                  [disabled]="bien.estadoPedido !== 'SinPedido'"
                >
                  <i class="fa-solid fa-paper-plane me-1"></i>
                  {{
                    bien.estadoPedido === 'SinPedido'
                      ? 'Pedir'
                      : bien.estadoPedido === 'PendienteConfirmar'
                        ? 'Pendiente a Confirmar'
                        : 'En curso..'
                  }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div *ngIf="hayPendientes" class="alert alert-warning alert-dismissible fade show" role="alert">
      Los bienes con stock bajo y estado "En curso..." se borrarán cuando confirme la llegada y
      conformidad del bien.
      <button type="button" class="btn-close" (click)="cerrarAlerta()"></button>
    </div>

    <ng-template #noItems>
      <div class="text-center p-3">
        <p>No hay productos con stock bajo.</p>
      </div>
    </ng-template>

    <div class="modal-footer">
      <button type="button" class="btn btn-secondary" (click)="activeModal.close()">Cerrar</button>
    </div>
  `,
})
export class ModalBajoStockCamapamento {
  @Input() bienesBajoStock: BienesCampamentosDto[] = [];
  @Output() stockActualizado = new EventEmitter<void>();

  private subs: Subscription = new Subscription();
  private pedidoService = inject(PedidosBienesService);
  private authService = inject(AuthService);
  private recepcionEvent = inject(RecepcionEventService);
  private mensajeService = inject(MensajeService);
  private modalService = inject(NgbModal);
  mostrarAlerta: boolean = true;
  idAlmacen!: number;

  constructor(
    public activeModal: NgbActiveModal,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    const almacen = this.authService.getIdAlmacen();
    if (!almacen) {
      console.error('No se encontró el almacén del usuario logueado.');
      return;
    }
    this.idAlmacen = almacen;

    // Inicializa estadoPedido
    this.bienesBajoStock.forEach((b) => {
      if (!b.estadoPedido) b.estadoPedido = 'SinPedido';
    });

    // Actualiza estados de pedidos al abrir modal
    this.actualizarEstadosPedidos();

    // Suscripción a eventos de confirmación de recepción
    this.recepcionEvent.recepcionConfirmada$.subscribe(() => {
      this.actualizarEstadosPedidos();
    });
  }

  
get hayPendientes(): boolean {
  return (
    this.mostrarAlerta &&
    this.bienesBajoStock.some((b) => b.estadoPedido === 'Enviado')
  );
}



  ngOnDestroy() {
    this.subs.unsubscribe();
  }
  cerrarAlerta() {
    this.mostrarAlerta = false;
  }
  actualizarEstadosPedidos() {
    this.pedidoService.getPedidosBienes().subscribe({
      next: (pedidos) => {
        const pedidosAlmacen = pedidos.filter((p) => p.idAlmacenSolicitante === this.idAlmacen);

        this.bienesBajoStock.forEach((bien) => {
          const pedidoActual = pedidosAlmacen.find((p) => p.idBienes === bien.id_Bienes);

          if (!pedidoActual) {
            // Sin pedido, puede enviar si stock bajo
            bien.estadoPedido = (bien.cantidadTotal ?? 0) < 5 ? 'SinPedido' : 'Enviado';
          } else {
            // Pedido existe: bloquea hasta confirmación
            switch (pedidoActual.estado) {
              case 'Pendiente':
                bien.estadoPedido = 'PendienteConfirmar';
                break;
              case 'Confirmado':
                bien.estadoPedido = 'Enviado';
                break;
              default:
                bien.estadoPedido = 'SinPedido';
            }
          }
        });

        this.cdr.detectChanges();
      },
      error: () => this.mensajeService.error('Error al actualizar pedidos'),
    });
  }

  abrirModalPedido(bien: BienesCampamentosDto) {
    const modalRef = this.modalService.open(ModalCrearPedido, {
      centered: true,
      backdrop: 'static',
      windowClass: 'pedido-modal',
    });

    modalRef.componentInstance.bien = bien;
    modalRef.componentInstance.idAlmacen = this.idAlmacen;


    modalRef.result
      .then((id: number) => {
        if (id) {
          this.mensajeService.exito(`Pedido creado correctamente`);
          bien.estadoPedido = 'PendienteConfirmar';
          this.stockActualizado.emit();
          this.cdr.detectChanges();
        }
      })
      .catch(() => {});
  }
}
