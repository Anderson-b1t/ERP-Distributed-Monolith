import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  NgbDatepickerModule,
  NgbDropdownModule,
  NgbPaginationModule,
} from '@ng-bootstrap/ng-bootstrap';
import { MermaCampamentoDto } from '../../../Dto/MermaCampamentoDto';
import { AuthService } from '@/src/app/features/Aut/services/Auth.service';
import { MensajeService } from '@/src/app/core/services/eventos.service';
import { BienesCampamentoService } from '../../../services/BienesCampamentos.service';
import { RecepcionEventService } from '../../../services/RecepcionEvent.service';
import { MermaCampamentoService } from '../../../services/MermaCampamento.service';

@Component({
  selector: 'app-tabla-merma',
  standalone: true,
  imports: [CommonModule, FormsModule, NgbPaginationModule, NgbDropdownModule, NgbDatepickerModule],

  templateUrl: './tabla-merma.html',
  styleUrl: './tabla-merma.css',
})
export class TablaMerma implements OnInit{
  merma: MermaCampamentoDto[] = [];
  idAlmacen!: number;

  constructor(
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
    private mensajes: MensajeService,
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
    this.cargarMerma();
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
}
