import { ChangeDetectorRef, Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { PedidosBienesDto } from '@/src/app/features/Campamentos/Dto/pedido';
import { PedidosNotificacionService } from '@/src/app/features/Campamentos/services/PedidosNotificacion.service';
import { groupBy } from 'lodash';
import { Input } from '@angular/core';
import { AuthService } from '@/src/app/features/Aut/services/Auth.service';
import { FormsModule } from '@angular/forms';
import { MensajeService } from '@/src/app/core/services/eventos.service';
import { AlmacenService } from '@/src/app/features/infraestructura/services/Almacen.service';
import { AlmacenDto } from '@/src/app/features/infraestructura/Dto/Almcacen.Dto';
import { Subscription } from 'rxjs';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-modal-detalle-pedidos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-header border-0 pb-0">
      <h5 class="modal-title fw-bold text-primary">
        <i class="fa fa-list-alt me-2"></i> Detalle de pedidos
      </h5>
      <button type="button" class="btn-close" (click)="activeModal.dismiss()"></button>
    </div>

    <div class="modal-body">
      <div *ngFor="let p of pedidos" class="pedido-card shadow-sm rounded mb-3">
        <!-- Header del pedido -->
        <div class="pedido-header d-flex justify-content-between align-items-center">
          <strong class="text-dark">{{ p.nombreBien }}</strong>
          <span
            class="badge estado"
            [ngClass]="{
              'bg-secondary': p.estado === 'Confirmado',
            }"
          >
            {{ p.estado }}
          </span>
        </div>

        <!-- Info del pedido -->
        <div class="pedido-body mt-2">
          <div class="d-flex align-items-center justify-content-between">
            <span class="text-muted">Cantidad Aprovada:</span>
            <input
              type="number"
              class="form-control form-control-sm text-center fw-bold"
              [value]="p.cantidadAprobada"
              disabled
              style="width: 90px;"
            />
          </div>
        </div>

        <!-- Acciones -->
        <div class="pedido-footer text-end mt-3" *ngIf="role === 'AlmaceneroCampamento'">
          <button
            class="btn btn-outline-secondary btn-sm rounded-pill px-3 me-2"
            (click)="activeModal.dismiss()"
          >
            <i class="fa fa-times"></i> Cerrar
          </button>
          <button
            class="btn btn-primary btn-sm shadow-sm rounded-pill px-3"
            (click)="irAatenderPedidosConfirmados()"
          >
            <i class="fa fa-arrow-right"></i> Ir a ver
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .badge {
        font-size: 0.75rem;
        text-transform: uppercase;
      }
      input,
      select {
        font-size: 0.8rem;
      }
      .pedido-card {
        background: #fff;
        border: 1px solid #e5e5e5;
        padding: 1rem;
        transition: all 0.2s ease-in-out;
      }
      .pedido-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
      }

      .pedido-header strong {
        font-size: 1rem;
      }

      .estado {
        font-size: 0.75rem;
        padding: 0.35em 0.7em;
        border-radius: 50px;
        text-transform: uppercase;
      }

      .pedido-footer .btn {
        font-size: 0.85rem;
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
      }
    `,
  ],
})
export class ModalDetallePedidosConfirmadosCampaComponent implements OnInit {
  pedidos: PedidosBienesDto[] = [];
  @Output() pedidoActualizado = new EventEmitter<{ idPedido: number; estado: string }>();
  @Input() nombreAlmacen: string = '';
  datosalmacen: AlmacenDto[] = [];
  role: string = '';
  private roleSub: Subscription | undefined;

  mostrarHeader = false;
  constructor(
    public activeModal: NgbActiveModal,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
    private router: Router,
  ) {}

  ngOnInit(): void {
    ////role

    this.roleSub = this.authService.role$.subscribe((role) => {
      this.role = role ?? '';
      console.log('ROL:', this.role); // <--- ver el rol
      this.cdr.detectChanges();
    });
  }

  irAatenderPedidosConfirmados(): void {
    this.activeModal.close(); // 🔹 Cierra el modal
    this.router.navigate(['/inventarios-bienes/areaBienes/requerimientos']); // 🔹 Redirige
  }
}
