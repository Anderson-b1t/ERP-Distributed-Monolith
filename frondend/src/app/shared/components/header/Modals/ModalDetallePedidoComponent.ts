import { Component, EventEmitter, OnInit, Output } from '@angular/core';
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



@Component({
  selector: 'app-modal-detalle-pedidos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-header">
      <h5 class="modal-title">Detalle de pedidos  </h5>
      <button type="button" class="btn-close" (click)="activeModal.dismiss()"></button>
    </div>

    <div class="modal-body">
      <div *ngFor="let p of pedidos" class="mb-3 p-2 shadow-sm rounded border">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <strong>{{ p.nombreBien }}</strong>
          <span class="badge" [ngClass]="{
            'bg-secondary': p.estado === 'Pendiente',
            'bg-success': p.estado === 'Confirmado',
            'bg-danger': p.estado === 'Rechazado'
          }">{{ p.estado }}</span>
        </div>

        <div class="d-flex align-items-center gap-2 mb-2">
         <h6>Monto solicitado:</h6>
          <input type="number" class="form-control form-control-sm" [value]="p.cantidadSolicitada" disabled style="width: 80px;">
        
        </div>

      </div>
    </div>
  `,
  styles: [`
    .badge {
      font-size: 0.75rem;
      text-transform: uppercase;
    }
    input, select {
      font-size: 0.8rem;
    }
  `]
})
export class ModalDetallePedidosComponent {
  pedidos: PedidosBienesDto[] = [];
  @Output() pedidoActualizado = new EventEmitter<{ idPedido: number, estado: string }>()
  @Input() nombreAlmacen: string = '';
    datosalmacen: AlmacenDto[]=[];

mostrarHeader = false;
  constructor(
    public activeModal: NgbActiveModal,
    private pedidosService: PedidosNotificacionService,
     private mensajeService: MensajeService,
     private obteneralmacen: AlmacenService

  ) {

    
  }

 




  confirmar(p: PedidosBienesDto) {
  this.pedidosService.actualizarEstado(
    p.idPedido,
    'Confirmado',
    p.cantidadAprobada,
    p.observacion
  ).subscribe(() => {
    this.mensajeService.exito("Se confirmó con éxito el pedido");
    this.activeModal.close({
      idPedido: p.idPedido,
      estado: 'Confirmado'
    });
  });
}

rechazar(p: PedidosBienesDto) {
  this.pedidosService.actualizarEstado(
    p.idPedido,
    'Rechazado',
    0,
    p.observacion
  ).subscribe(() => {
    this.mensajeService.error("Se rechazó el pedido");
    this.activeModal.close({
      idPedido: p.idPedido,
      estado: 'Rechazado'
    });
  });
}





}
