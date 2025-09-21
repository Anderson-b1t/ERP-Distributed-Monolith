import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterLink, RouterModule, RouterOutlet } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../../Aut/services/Auth.service';
import { CommonModule } from '@angular/common';
import { BienesCampamentosDto } from '../../../Dto/BienesCampamentosDto';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalBajoStockCamapamento } from './ModalBajoStockCampamento';
import { StockCampamentosService } from '../../../services/StockCampamentos.service';
import { BienesCampamentoService } from '../../../services/BienesCampamentos.service';
import { RecepcionEventService } from '../../../services/RecepcionEvent.service';
import { PedidosBienesService } from '../../../services/PedidosBienes.service';

@Component({
  selector: 'app-area-maquinaria',
  standalone: true,
  imports: [RouterModule, RouterOutlet, RouterLink, FormsModule, ReactiveFormsModule, CommonModule],
  templateUrl: './areaCampamenosVsitaAlmac.html',
  styles: [
    `
      ::ng-deep .modal-xl {
        max-width: 80% !important;
      }

      ::ng-deep .modal-fullscreen {
        max-width: 70% !important;
      }

      @media (max-width: 576px) {
        ::ng-deep .modal-xl {
          max-width: 100% !important;
          margin: 0; /* sin márgenes */
        }
        ::ng-deep .modal-content {
          height: 100vh;
          border-radius: 0; /* sin bordes redondeados */
        }
      }
    `,
  ],
})
export class AreaCampamenosVistaAlmaceneroComponent implements OnInit {
  stockBajo: BienesCampamentosDto[] = [];
  mostrarAlerta = true;
  private idAlmacen!: number;
  constructor(
    private modalService: NgbModal,
    private stockService: BienesCampamentoService,
    private authService: AuthService,
    private recepcionEvent: RecepcionEventService,
    private pedidoService: PedidosBienesService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    const id = this.authService.getIdAlmacen();
    if (!id) return;
    this.idAlmacen = id;

    // Suscripción al evento de recepción confirmada
    this.recepcionEvent.recepcionConfirmada$.subscribe(() => {
      this.cargarStockBajo(); // método separado para recargar
    });

    // Cargar stock bajo al iniciar

    this.recepcionEvent.CargarStockBajo$.subscribe(() => {
      this.cargarStockBajo();
    });

     this.cargarStockBajo();
  }

  cargarStockBajo() {
    this.stockService.getStockBajo(this.idAlmacen).subscribe({
      next: (resp) => {
        this.stockBajo = resp.registros || [];

        // Después de cargar el stock, actualizamos los estados según los pedidos
        this.actualizarEstadosPedidos();

        this.mostrarAlerta = this.stockBajo.length > 0;
      },
      error: () => {
        console.error('Error al cargar stock bajo');
      },
    });
  }

  actualizarEstadosPedidos() {
    this.pedidoService.getPedidosBienes().subscribe({
      next: (pedidos) => {
        const pedidosAlmacen = pedidos.filter((p) => p.idAlmacenSolicitante === this.idAlmacen);

        this.stockBajo.forEach((bien) => {
          const pedidoActual = pedidosAlmacen.find((p) => p.idBienes === bien.id_Bienes);

          if (!pedidoActual) {
            // No hay pedido, desbloquear si stock bajo
            bien.estadoPedido = (bien.cantidadTotal ?? 0) < 5 ? 'SinPedido' : 'Enviado';
          } else {
            // Hay pedido: bloquear hasta que se confirme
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

        // Forzar que Angular actualice la vista
        this.cdr.detectChanges();
      },
      error: () => console.error('Error al obtener pedidos'),
    });
  }

  MostarBajoStock(): void {
    if (!this.stockBajo || this.stockBajo.length === 0) return;

    const modalRef = this.modalService.open(ModalBajoStockCamapamento, {
      size: 'xl',
      backdrop: 'static',
      fullscreen: 'sm-down',
    });

    modalRef.componentInstance.bienesBajoStock = [...this.stockBajo];

    // Cada vez que se confirme una recepción, actualizamos stock y pedidos
    this.recepcionEvent.recepcionConfirmada$.subscribe(() => {
      this.cargarStockBajo();
    });

    modalRef.result.catch(() => {});
  }
}
