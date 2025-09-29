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
import { EventEmitter, Output } from '@angular/core';
import { BienesCampamentoService } from '../../../services/BienesCampamentos.service';
import { RecepcionEventService } from '../../../services/RecepcionEvent.service';
import { MermaCampamentoService } from '../../../services/MermaCampamento.service';
import { MermaCampamentoDto } from '../../../Dto/MermaCampamentoDto';

@Component({
  selector: 'app-tablaCampamentoBienesRecepcion',
  templateUrl: './tablaCampamentoBienesRecepcion.html',
  styleUrls: ['./tablaCampamentoBienesRecepcion.css'],
  standalone: true,
  imports: [CommonModule, FormsModule, NgbPaginationModule, NgbDropdownModule, NgbDatepickerModule],
})
export class TablaCampamentoBienesRecepcionCompont {
  pendientes: RecepcionBienesCampamento[] = [];
  merma: MermaCampamentoDto[] = [];
  idAlmacen!: number;
  @Output() recepcionConfirmada = new EventEmitter<number>(); // emitirá el id del item confirmado

  constructor(
    private recepcionService: RecepcionBienesCampamentoService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
    private mensajes: MensajeService,
    private recep: BienesCampamentoService,
    private recepcionEvent: RecepcionEventService,
    private MermaRecepcion: MermaCampamentoService,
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
        observacionRecepcion: x.observacionRecepcion,
      }));
      this.cdr.detectChanges();
    });
  }

  cargarMerma() {
    this.MermaRecepcion.getByAlmacen(this.idAlmacen).subscribe((data) => {
      this.merma = data.map((x) => ({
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
      observacionRecepcion: item.observacionRecepcion ?? '',
    };
    console.log('tus datos son:', dto);

    this.recepcionService.confirmarRecepcion(dto).subscribe((res) => {
      if (res.success) {
        // Eliminar el item confirmado de la tabla
        this.pendientes = this.pendientes.filter((x) => x.idRecepcion !== item.idRecepcion);

        this.cdr.detectChanges();
        this.mensajes.exito('Éxito al confirmar la recepción');

        this.cargarPendientes();

        // 🔹 Emitir evento al padre si es necesario
        this.recepcionConfirmada.emit(item.idRecepcion);
        this.recepcionEvent.emitirRecepcion(item.idRecepcion);
      } else {
        this.mensajes.error('Error al confirmar la recepción.');
      }
    });
  }
}
