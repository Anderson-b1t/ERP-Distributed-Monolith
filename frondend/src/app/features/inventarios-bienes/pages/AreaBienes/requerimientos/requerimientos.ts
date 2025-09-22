import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TipoBienService } from '../../../services/tipoBien.service';
import { MensajeService } from '../../../services/eventos.service';
import { PedidosBienesDto } from '@/src/app/features/Campamentos/Dto/pedido';
import { PedidosBienesService } from '@/src/app/features/Campamentos/services/PedidosBienes.service';
import { AuthService } from '@/src/app/features/Aut/services/Auth.service';
import { UsuariosDto } from '@/src/app/features/Aut/Dto/UsuariosDto';
import { PedidosNotificacionService } from '@/src/app/features/Campamentos/services/PedidosNotificacion.service';
import { groupBy } from 'lodash';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-requerimientos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './requerimientos.html',
  styleUrls: ['./requerimientos.css'],
})
export class Requerimientos implements OnInit {
  activeTab: string = 'Requerimientos';
  modoVista: 'accordion' | 'cards' = 'accordion';

  pedidos: PedidosBienesDto[] = [];
  pedidosPorAlmacen: { [key: string]: PedidosBienesDto[] } = {};
  almacenesKeys: string[] = [];

  idUsuario!: UsuariosDto;
  role: string = '';
  idAlmacen!: number;
  private roleSub: Subscription | undefined;

  tipos = [{ nombre: 'Urgente' }, { nombre: 'Normal' }, { nombre: 'Bajo demanda' }];

  particularidades = [
    { nombre: 'Frágil', descripcion: 'Requiere cuidado especial en el transporte.' },
    { nombre: 'Perecedero', descripcion: 'Debe entregarse en menos de 24 horas.' },
    { nombre: 'Voluminoso', descripcion: 'Requiere espacio adicional para almacenamiento.' },
  ];

  constructor(
    private tipoBienService: TipoBienService,
    private pedidosService: PedidosNotificacionService,

    private cdr: ChangeDetectorRef,
    private _mensajeService: MensajeService,
    private authService: AuthService,
  ) {}

  ngOnInit() {
    const usuario = this.authService.getUsuarioActual();
    if (!usuario) {
      console.error('No se encontró el id del usuario logueado.');
      return;
    }
    this.idUsuario = usuario;

    this.role = this.authService.getRole();

    const almacen = this.authService.getIdAlmacen();
    if (!almacen) {
      console.warn('No se encontró el almacén del usuario logueado.');
      this.idAlmacen = 0; // o null según tu lógica
    } else {
      this.idAlmacen = almacen;
    }
    this.cargarPedidos();
  }

  cargarPedidos() {
    this.pedidosService.cargarPedidos(this.idAlmacen).subscribe({
      next: (data) => {
        this.pedidos = data.map((pedido) => ({
          ...pedido,
          cantidadAprobada: pedido.cantidadSolicitada,
        }));

        this.agruparPorAlmacen();

        this.cdr.detectChanges();
        console.log('PEDIDOS AGRUPADOS:', this.pedidosPorAlmacen);
      },
      error: (err) => {
        console.error('Error al cargar pedidos', err);
        this._mensajeService.error('No se pudieron cargar los pedidos');
      },
    });
  }

  private agruparPorAlmacen() {
    let pedidosFiltrados: PedidosBienesDto[] = [];

    if (this.role === 'Administrador' && !this.idAlmacen) {
      pedidosFiltrados = this.pedidos.filter((p) => p.estado === 'Pendiente');
    } else {
      pedidosFiltrados = this.pedidos.filter(
        (p) => p.estado === 'Pendiente' && p.idAlmacenCentral === this.idAlmacen,
      );
    }

    this.pedidosPorAlmacen = groupBy(pedidosFiltrados, (p) => p.nombreAlmacenSolicitante) as {
      [key: string]: PedidosBienesDto[];
    };

    this.almacenesKeys = Object.keys(this.pedidosPorAlmacen);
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
      idPedido: pedido.idPedido,
      estado: nuevoEstado,
      fechaRespuesta: new Date().toISOString(),
      idUsuarioRespuesta: this.idUsuario.id_Usuario,
      cantidadAprobada: pedido.cantidadAprobada,
    };

    console.log('datos pedido:', updateData);

    this.pedidosService.actualizarPedidoBien(pedido.idPedido, updateData).subscribe({
      next: () => {
        pedido.estado = nuevoEstado;
        pedido.fechaRespuesta = updateData.fechaRespuesta;
        pedido.cantidadAprobada;
        this._mensajeService.exito(`Pedido ${nuevoEstado.toLowerCase()} correctamente`);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error actualizando pedido', err);
        this._mensajeService.error('No se pudo actualizar el estado del pedido');
      },
    });
  }

  get pedidosOrdenados(): PedidosBienesDto[] {
    const orden = { Pendiente: 1, Confirmado: 2, Rechazado: 3 };
    return [...this.pedidos].sort(
      (a, b) => orden[a.estado as keyof typeof orden] - orden[b.estado as keyof typeof orden],
    );
  }
}
