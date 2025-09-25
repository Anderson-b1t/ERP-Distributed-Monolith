import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-modal-enviar-whatsapp',
  standalone:true,
   imports: [CommonModule, FormsModule],

  template: `
    <div class="modal-header">
      <h5 class="modal-title">Enviar a WhatsApp</h5>
      <button type="button" class="btn-close" aria-label="Close" (click)="activeModal.dismiss()"></button>
    </div>
    <div class="modal-body">
      <label for="numero">Número de WhatsApp:</label>
      <input id="numero" type="text" [(ngModel)]="numero" class="form-control" placeholder="+51987654321"/>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" (click)="activeModal.dismiss()">Cancelar</button>
      <button class="btn btn-success" (click)="enviar()">Enviar</button>
    </div>
  `
})
export class ModalEnviarWhatsAppComponent {
  numero: string = '';

  constructor(public activeModal: NgbActiveModal) {}

  enviar() {
    if (!this.numero) return;
    this.activeModal.close(this.numero); // devuelve el número al componente padre
  }
}
