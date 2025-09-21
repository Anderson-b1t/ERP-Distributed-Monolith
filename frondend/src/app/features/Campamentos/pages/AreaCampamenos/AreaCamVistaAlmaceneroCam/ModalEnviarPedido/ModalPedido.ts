import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

import { MensajeService } from '@/src/app/core/services/eventos.service';
import { AuthService } from '@/src/app/features/Aut/services/Auth.service';
import { RecepcionBinesDto } from 'src/app/features/inventarios-bienes/Dto/RecepcionBinesDto';
import { PedidosBienesService } from '../../../../services/PedidosBienes.service';
import { PedidosBienesDto } from '../../../../Dto/pedido';
import { RecepcionEventService } from '../../../../services/RecepcionEvent.service';

@Component({
  selector: 'app-modal-crear-pedido',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-header bg-primary text-white">
      <h5 class="modal-title">Crear Pedido: {{ bien.nombre }}</h5>
      <button
        type="button"
        class="btn-close btn-close-white"
        (click)="activeModal.dismiss()"
      ></button>
    </div>
    <div class="modal-body">
      <div class="mb-3">
        <label class="form-label">Cantidad a pedir</label>
        <input type="number" class="form-control" [(ngModel)]="cantidad" min="1" />
      </div>
      <div class="mb-3">
        <label class="form-label">Observación</label>
        <textarea class="form-control" [(ngModel)]="observacion" rows="3"></textarea>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" (click)="activeModal.dismiss()">Cancelar</button>
      <button class="btn btn-primary" (click)="crearPedido()">Enviar Pedido</button>
    </div>
  `,
})
export class ModalCrearPedido {
  @Input() bien!: RecepcionBinesDto;
  @Input() idAlmacen!: number;

  cantidad: number = 1;
  observacion: string = '';

  private _pedidosService = inject(PedidosBienesService);
  private _mensajeService = inject(MensajeService);
  private _authService = inject(AuthService);

  constructor(
    public activeModal: NgbActiveModal,
    private recepcionEvent: RecepcionEventService,
  ) {}

  crearPedido() {
    if (!this.bien || !this.idAlmacen) {
      this._mensajeService.error('Faltan datos para crear el pedido');
      return;
    }

    const usuarioActual = this._authService.getUsuarioActual(); // Esto devuelve UsuariosDto | null
    if (!usuarioActual) {
      this._mensajeService.error('No se encontró el usuario logueado');
      return;
    }

    const nuevoPedido: Partial<PedidosBienesDto> = {
      idBienes: this.bien.id_Bienes,
      idAlmacenSolicitante: this.idAlmacen,
      idAlmacenCentral: 1, // Cambiar si tu central es dinámica
      idUsuarioSolicitante: usuarioActual.id_Usuario, // ⚠ solo el número
      cantidadSolicitada: this.cantidad,
      observacion: this.observacion,
    };

    this._pedidosService.crearPedidoBien(nuevoPedido).subscribe({
      next: (id) => {
        this._mensajeService.exito(`Pedido creado correctamente`);
        this.activeModal.close(id);
        this.recepcionEvent.emitirRecepcion(id);
      },
      error: () => this._mensajeService.error('Error al crear el pedido'),
    });
  }
}
