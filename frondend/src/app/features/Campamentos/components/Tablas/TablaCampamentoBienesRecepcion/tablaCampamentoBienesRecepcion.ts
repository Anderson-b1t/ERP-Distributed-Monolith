import { AsyncPipe, CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  NgbDatepickerModule,
  NgbDropdownModule,
  NgbPaginationModule,
} from '@ng-bootstrap/ng-bootstrap';
import { BehaviorSubject } from 'rxjs';
import {
  ConfirmarRecepcion,
  RecepcionBienesCampamento,
} from '../../../Dto/RecepcionBienesCampamentoDto';
import { RecepcionBienesCampamentoService } from '../../../services/RecepcionBienesCampamento.service';
import { AuthService } from '@/src/app/features/Aut/services/Auth.service';
import { MensajeService } from '@/src/app/core/services/eventos.service';
import {  EventEmitter, Output } from '@angular/core';


@Component({
  selector: 'app-tablaCampamentoBienesRecepcion',
  templateUrl: './tablaCampamentoBienesRecepcion.html',
  styleUrls: ['./tablaCampamentoBienesRecepcion.css'],
  standalone: true,
  imports: [CommonModule, FormsModule, NgbPaginationModule, NgbDropdownModule, NgbDatepickerModule],
})
export class TablaCampamentoBienesRecepcionCompont {
  pendientes: RecepcionBienesCampamento[] = [];
  idAlmacen!: number;
@Output() recepcionConfirmada = new EventEmitter<number>(); // emitirá el id del item confirmado

  constructor(
    private recepcionService: RecepcionBienesCampamentoService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
    private mensajes: MensajeService,
  ) {}

  ngOnInit(): void {
    // Obtener idAlmacen del usuario logueado
    const almacen = this.authService.getIdAlmacen();
    if (!almacen) {
      console.error('No se encontró el almacén del usuario logueado.');
      return;
    }
    this.idAlmacen = almacen;

    this.cargarPendientes();
  }

  cargarPendientes() {
    this.recepcionService.getPendientes(this.idAlmacen).subscribe((data) => {
      this.pendientes = data.map((x) => ({
        ...x,
        cantidadRecibida: x.cantidadAsignada,
      }));
      this.cdr.detectChanges();
    });
  }

 confirmar(item: RecepcionBienesCampamento) {
  const dto: ConfirmarRecepcion = {
    idRecepcion: item.idRecepcion,
    cantidadRecibida: item.cantidadRecibida!,
    observacion: item.observacion,
  };

  this.recepcionService.confirmarRecepcion(dto).subscribe((res) => {
    if (res.success) {
      // Eliminar el item de la tabla al confirmar
      this.pendientes = this.pendientes.filter((x) => x.idRecepcion !== item.idRecepcion);

      this.cdr.detectChanges();
      this.mensajes.exito('Exito al confirmar la recepcion');

      // 🔹 Emitir evento al padre
      this.recepcionConfirmada.emit(item.idRecepcion);
    } else {
      this.mensajes.error('Error al confirmar la recepción.');
    }
  });
}

}
