  import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
  import { CommonModule } from '@angular/common';
  import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
  import { PedidosBienesDto } from '@/src/app/features/Campamentos/Dto/pedido';
  import { PedidosNotificacionService } from '@/src/app/features/Campamentos/services/PedidosNotificacion.service';
  import { groupBy } from 'lodash';
  import { Input } from '@angular/core';
  import { AuthService } from '@/src/app/features/Aut/services/Auth.service';
  import { ModalDetallePedidosComponent } from './ModalDetallePedidoComponent';

  @Component({
    selector: 'app-modal-pedidos',
    standalone: true,
    imports: [CommonModule],
    template: `
      <div class="modal-header">
        <h5 class="modal-title">Bandeja de mensajes</h5>
        <button type="button" class="btn-close" (click)="activeModal.dismiss()"></button>
      </div>

      <div class="modal-body">
        <div class="card mb-3 shadow-sm">
          <div class="card-body">
            <h6 class="card-subtitle mb-2 text-muted">Pedidos Pendientes</h6>
            <div *ngIf="almacenesKeys.length === 0" class="text-center py-3 text-muted">
              <i class="fa fa-inbox fa-2x"></i>
              <p class="mt-2">No tienes pedidos pendientes.</p>
            </div>

            <div *ngFor="let almacen of almacenesKeys" class="mb-2">
              <div
                class="d-flex justify-content-between align-items-center bg-light p-2 rounded shadow-sm"
              >
                <span>{{ pedidosPorAlmacen[almacen][0].nombreAlmacenSolicitante }}</span>
                <button class="btn btn-sm btn-primary" (click)="abrirDetallePedidos(almacen)">
                  Ver pedidos
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `,
    styles: [
      `
        .pedido-card {
          background-color: #f8f9fa;
          transition:
            transform 0.2s,
            box-shadow 0.2s;
        }
        .pedido-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }
        .badge {
          font-size: 0.8rem;
          text-transform: uppercase;
        }
        .btn-group button {
          min-width: 80px;
        }
      `,
    ],
  })
  export class ModalPedidosComponent implements OnInit {
    pedidos: PedidosBienesDto[] = [];
    pedidosPorAlmacen: { [key: string]: PedidosBienesDto[] } = {};
    almacenesKeys: string[] = [];
    idAlmacen!: number;


    constructor(
      public activeModal: NgbActiveModal,
      private pedidosService: PedidosNotificacionService,
      private authService: AuthService,
      private modalService: NgbModal,
      private cdr: ChangeDetectorRef,
    ) {}

    ngOnInit() {
      const almacen = this.authService.getIdAlmacen();
      if (!almacen) {
        console.error('No se encontró el almacén del usuario logueado.');
        return;
      }
      this.idAlmacen = almacen;

      this.pedidosService.pedidos$.subscribe((pedidos) => {
        this.pedidos = pedidos;
        this.agruparPorAlmacen();
        this.cdr.detectChanges();
      });

      this.pedidosService.cargarPedidos(this.idAlmacen).subscribe();
    }

    private agruparPorAlmacen() {
      this.pedidosPorAlmacen = groupBy(
        this.pedidos.filter((p) => p.estado === 'Pendiente'),
        (p) => `Almacén ${p.idAlmacenSolicitante}`,
      ) as { [key: string]: PedidosBienesDto[] };

      this.almacenesKeys = Object.keys(this.pedidosPorAlmacen).filter(
        (key) => this.pedidosPorAlmacen[key].length > 0,
      );
      this.cdr.detectChanges();
      
    }

    abrirDetallePedidos(almacen: string) {
      const pedidosAlmacen = this.pedidosPorAlmacen[almacen];
      const nombreAlmacen = pedidosAlmacen[0]?.nombreAlmacenSolicitante || 'Almacén desconocido';

      // Marcar todos como leídos
      pedidosAlmacen.forEach((p) => {
        if (!p.leido) {
          this.pedidosService.marcarLeido(p.idPedido).subscribe();
        }
      });

      const modalRef = this.modalService.open(ModalDetallePedidosComponent, {
        size: 'lg',
        backdrop: 'static',
      });

      // Pasar pedidos al modal
      modalRef.componentInstance.pedidos = [...pedidosAlmacen];
        modalRef.componentInstance.nombreAlmacen = nombreAlmacen;

      // 🔥 Escuchar cada actualización de pedidos dentro del modal
      modalRef.componentInstance.pedidoActualizado.subscribe((resultado: any) => {
        const { idPedido, estado } = resultado;

        // Actualizo el estado en la lista local del padre
        const pedido = this.pedidos.find((p) => p.idPedido === idPedido);
        if (pedido) pedido.estado = estado;

        // Reagrupar para refrescar la vista
        this.agruparPorAlmacen();
      });
    }
  }
