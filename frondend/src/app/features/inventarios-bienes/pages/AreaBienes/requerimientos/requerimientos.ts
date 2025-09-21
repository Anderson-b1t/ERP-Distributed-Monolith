import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TipoBienService } from '../../../services/tipoBien.service';
import { MensajeService } from '../../../services/eventos.service';
import { PedidosBienesDto } from '@/src/app/features/Campamentos/Dto/pedido';
import { PedidosBienesService } from '@/src/app/features/Campamentos/services/PedidosBienes.service';

@Component({
  selector: 'app-requerimientos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './requerimientos.html',
  styleUrls: ['./requerimientos.css']
})
export class Requerimientos implements OnInit {
  activeTab: string = 'Requerimientos';

  // Arrays de ejemplo para mostrar en los tabs
pedidos: PedidosBienesDto[] = [];

  tipos = [
    { nombre: 'Urgente' },
    { nombre: 'Normal' },
    { nombre: 'Bajo demanda' }
  ];

  particularidades = [
    { nombre: 'Frágil', descripcion: 'Requiere cuidado especial en el transporte.' },
    { nombre: 'Perecedero', descripcion: 'Debe entregarse en menos de 24 horas.' },
    { nombre: 'Voluminoso', descripcion: 'Requiere espacio adicional para almacenamiento.' }
  ];

constructor(
  private tipoBienService: TipoBienService,
  private pedidosService: PedidosBienesService, // ✅ nuevo
  private cdr: ChangeDetectorRef,
  private _mensajeService: MensajeService
) {}


ngOnInit() {
  this.cargarPedidos();
}

cargarPedidos() {
  this.pedidosService.getPedidosPendientes().subscribe({
    next: (data) => {
      this.pedidos = data.map(pedido => ({
        ...pedido,
        cantidadAprobada: pedido.cantidadSolicitada // asignar por defecto
      }));
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('Error al cargar pedidos', err);
      this._mensajeService.error('No se pudieron cargar los pedidos');
    }
  });
}


  // Cambiar tab manualmente
  cambiarTab(tab: string) {
    this.activeTab = tab;
  }

  // Método para guardar un pedido (ejemplo)
  guardarPedido(form: any) {
    // Aquí podrías integrar tu servicio real
    console.log('Pedido guardado:', form);
    this._mensajeService.info('Pedido registrado correctamente');
    this.activeTab = 'Requerimientos'; // Volver a la lista después de guardar
  }



onCantidadAprobadaChange(pedido: PedidosBienesDto) {
  if (pedido.cantidadAprobada !== undefined && pedido.cantidadAprobada < 1) {
    pedido.cantidadAprobada = 1;
  }
}





  cambiarEstado(pedido: PedidosBienesDto, nuevoEstado: 'Confirmado' | 'Rechazado') {
  // Opcional: mostrar loading o deshabilitar botones aquí

  const updateData: Partial<PedidosBienesDto> = {
    estado: nuevoEstado,
    fechaRespuesta: new Date().toISOString(),
    idUsuarioRespuesta: 1 // Cambiar por usuario real o quitar si no es necesario
  };

  this.pedidosService.actualizarPedidoBien(pedido.idPedido, updateData).subscribe({
    next: () => {
      pedido.estado = nuevoEstado;
      pedido.fechaRespuesta = updateData.fechaRespuesta;
      this._mensajeService.info(`Pedido ${nuevoEstado.toLowerCase()} correctamente`);
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('Error actualizando pedido', err);
      this._mensajeService.error('No se pudo actualizar el estado del pedido');
    }
  });
}

}
