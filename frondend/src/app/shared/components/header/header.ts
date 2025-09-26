import { PerfilUsuario } from '@/src/app/features/Aut/pages/perfil-usuario/perfil-usuario';
import { AuthService } from '@/src/app/features/Aut/services/Auth.service';
import { UsuarioCompleto } from '@/src/app/features/Aut/services/perfilUsuario.service';
import { PedidosNotificacionService } from '@/src/app/features/Campamentos/services/PedidosNotificacion.service';
import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  HostListener,
  Injector,
  OnChanges,
  OnInit,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

import { Observable, Subscription } from 'rxjs';

import { MensajeService } from '@/src/app/core/services/eventos.service';

import { RecepcionEventService } from '@/src/app/features/Campamentos/services/RecepcionEvent.service';
import { PedidosBienesDto } from '@/src/app/features/Campamentos/Dto/pedido';
import { groupBy } from 'lodash';
import { ModalDetallePedidosComponent } from './Modals/ModalDetallePedidoComponent';
import { ModalDetallePedidosConfirmadosComponent } from './Modals/ModalDetallePedidosConfirmado';
import { ModalDetallePedidosConfirmadosCampaComponent } from './Modals/ModalDetallePedidoConCamp';
import { RecepcionBinesDto } from '@/src/app/features/inventarios-bienes/Dto/RecepcionBinesDto';

interface Servicio {
  nombre: string;
  url: string;
  icon: string;
  colorClass?: string;
}

interface Notification {
  message: string;
}

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, FormsModule, PerfilUsuario, RouterLink],
  templateUrl: './header.html',
  styleUrls: ['./header.css'],
})
export class Header implements OnInit {
  notifications: Notification[] = [];

  pedidos: PedidosBienesDto[] = [];
  pedidosConfirmadosList: PedidosBienesDto[] = [];
  pedidosConfirmadosCampList: PedidosBienesDto[] = [];

  pedidosPorAlmacen: { [key: string]: PedidosBienesDto[] } = {};
  pedidosConfirmados: { [key: string]: PedidosBienesDto[] } = {};
  pedidosConfirmadosCamp: { [key: string]: PedidosBienesDto[] } = {};

  almacenesConfirmadosKeys: string[] = [];
  almacenesConfirmadosCampKeys: string[] = [];
  almacenesKeys: string[] = [];

  ///stock bajo 
  alertasStockBajo: RecepcionBinesDto[] = [];


  pedidosPendientes = 0;
  isOpen = false;
  idAlmacen!: number;
  role: string = '';
  private roleSub: Subscription | undefined;

  constructor(
    private router: Router,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
    private pedidosService: PedidosNotificacionService,
    private modalService: NgbModal,
    private injector: Injector,
    private mensajeService: MensajeService,
    private recepcionEvent: RecepcionEventService,
  ) {}

  ngOnInit() {
    ////role
    this.roleSub = this.authService.role$.subscribe((role) => {
      this.role = role ?? '';
      console.log('ROL:', this.role); // <--- ver el rol
      this.cdr.detectChanges();
    });
    /////toglle
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('sidebarToggle');

    toggleBtn?.addEventListener('click', () => {
      sidebar?.classList.toggle('collapsed');
    });

    //////almacen
    const almacen = this.authService.getIdAlmacen();
    console.log('ID ALMACEN:', almacen); // <--- ver el idAlmacen
    if (!almacen) {
      console.warn('No se encontró el almacén del usuario logueado.');
      this.idAlmacen = 0; // o null según tu lógica
    } else {
      this.idAlmacen = almacen;
    }

    //////pedidos pendientes
    this.pedidosService.pedidos$.subscribe((pedidos) => {
      this.pedidos = pedidos;
      this.agruparPorAlmacen();
      this.agruparPorAlmacenConfirmados();
      this.cdr.detectChanges();
    });

    // Confirmados
    this.pedidosService.pedidosconfirmados$.subscribe((pedidos) => {
      this.pedidosConfirmadosList = pedidos;
      console.log('pedidos confirmados:', this.pedidosConfirmados);
      this.agruparPorAlmacenConfirmados();
      this.cdr.detectChanges();
    });

    // ConfirmadosCampa
    this.pedidosService.pedidosconfirmadosCamp$.subscribe((pedidos) => {
      this.pedidosConfirmadosCampList = pedidos;
      console.log('pedidos confirmados campamento RAW:', pedidos);
      this.agruparPorAlmacenConfirmadosCamp();
      this.cdr.detectChanges();
    });

    this.pedidosService.cargarPedidos(this.idAlmacen).subscribe();
    this.pedidosService.cargarPedidosConfirmados(this.idAlmacen).subscribe();

    const idAlmacenParam = this.idAlmacen > 0 ? this.idAlmacen : undefined;
    this.pedidosService.cargarPedidosConfirmadosParaCampamento(idAlmacenParam).subscribe();

    this.authService.usuarios$.subscribe(() => {
      this.cdr.detectChanges();
    });

    
  }

  get usuario$() {
    return this.authService.usuarios$;
  }

  abrirServicio(url: string) {
    window.open(url, '_blank');
  }

  /////////buscar /////
  onSearch() {
    console.log('Buscar:');
  }
  ////////////////////////

  toggleDropdown() {
    if (this.totalNotificaciones === 0) {
      // Mostrar mensaje sin abrir el modal
      this.mensajeService.info('No tienes mensajes pendientes.');
      return;
    }

    this.isOpen = !this.isOpen;
  }

  //////////////////////agrupar por almacen

  private agruparPorAlmacen() {
    let pedidosFiltrados: PedidosBienesDto[] = [];

    if (this.role === 'Administrador' && !this.idAlmacen) {
      // Administrador sin almacén ve todos los pedidos pendientes
      pedidosFiltrados = this.pedidos.filter((p) => p.estado === 'Pendiente');
      console.log('Administrador sin almacén, pedidos filtrados:', pedidosFiltrados);
    } else {
      // Usuario normal: solo pedidos pendientes de su almacén
      pedidosFiltrados = this.pedidos.filter(
        (p) => p.estado === 'Pendiente' && p.idAlmacenCentral === this.idAlmacen,
      );
      console.log('Usuario normal, pedidos filtrados:', pedidosFiltrados);
    }

    this.pedidosPorAlmacen = groupBy(
      pedidosFiltrados,
      (p) => `Almacén ${p.idAlmacenSolicitante}`,
    ) as { [key: string]: PedidosBienesDto[] };
    console.log('Pedidos agrupados por almacén:', this.pedidosPorAlmacen);

    this.almacenesKeys = Object.keys(this.pedidosPorAlmacen).filter(
      (key) => this.pedidosPorAlmacen[key].length > 0,
    );

    this.pedidosPendientes = pedidosFiltrados.length;
  }

  private agruparPorAlmacenConfirmados() {
    let pedidosFiltradosconfirmados: PedidosBienesDto[] = [];

    if (this.role === 'Almacenero') {
      pedidosFiltradosconfirmados = this.pedidosConfirmadosList.filter(
        (p) => p.estado === 'Confirmado' && p.idAlmacenCentral === this.idAlmacen,
      );
    } 

    this.pedidosConfirmados = groupBy(
      pedidosFiltradosconfirmados,
      (p) => `${p.nombreAlmacenSolicitante} → Confirmado por ${p.nombreAlmacenConfirmante}`,
    ) as { [key: string]: PedidosBienesDto[] };

    this.almacenesConfirmadosKeys = Object.keys(this.pedidosConfirmados).filter(
      (key) => this.pedidosConfirmados[key].length > 0,
    );
  }

  private agruparPorAlmacenConfirmadosCamp() {
    let pedidosFiltradosconfirmadosCamp: PedidosBienesDto[] = [];

    if (this.role === 'AlmaceneroCampamento') {
      pedidosFiltradosconfirmadosCamp = this.pedidosConfirmadosCampList.filter(
        (p) =>
          p.estado === 'Confirmado' &&
          (this.idAlmacen > 0 ? p.idAlmacenSolicitante === this.idAlmacen : true),
      );
    }

    this.pedidosConfirmadosCamp = groupBy(
      pedidosFiltradosconfirmadosCamp,
      (p) => `${p.nombreAlmacenSolicitante} → Confirmado por ${p.nombreAlmacenConfirmante}`,
    ) as { [key: string]: PedidosBienesDto[] };

    this.almacenesConfirmadosCampKeys = Object.keys(this.pedidosConfirmadosCamp).filter(
      (key) => this.pedidosConfirmadosCamp[key].length > 0,
    );
  }

  // Cerrar si haces clic fuera
  @HostListener('document:click', ['$event'])
  clickOutside(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.dropdown')) {
      this.isOpen = false;
    }
  }

  //////////pedidos detalle
  abrirDetallePedidos(almacen: string) {
    const pedidosAlmacen = this.pedidosPorAlmacen[almacen];
    pedidosAlmacen.forEach((p) => {
      if (!p.leido) {
        this.pedidosService.marcarLeido(p.idPedido).subscribe();
      }
    });
    const modalRef = this.modalService.open(ModalDetallePedidosComponent, {
      size: 'lg',
      backdrop: 'static',
    });

    modalRef.componentInstance.pedidos = [...pedidosAlmacen];
    modalRef.componentInstance.pedidoActualizado.subscribe((resultado: any) => {
      const { idPedido, estado } = resultado;
      const pedido = this.pedidos.find((p) => p.idPedido === idPedido);
      if (pedido) pedido.estado = estado;
      this.agruparPorAlmacen();
    });
  }

  ////////////////////pedidos confirmados
  abrirDetallePedidosConfirmados(almacen: string) {
    const pedidosAlmacenconfirmados = this.pedidosConfirmados[almacen];  
    const modalRef = this.modalService.open(ModalDetallePedidosConfirmadosComponent, {
      size: 'lg',
      backdrop: 'static',
    });

    modalRef.componentInstance.pedidos = [...pedidosAlmacenconfirmados];
    modalRef.componentInstance.pedidoActualizado.subscribe((resultado: any) => {
      const { idPedido, estado } = resultado;
      const pedido = this.pedidos.find((p) => p.idPedido === idPedido);
      if (pedido) pedido.estado = estado;
      this.agruparPorAlmacenConfirmados();
      
    });
  }


  /////////////////////pedidos confirmados camapamento
   abrirDetallePedidosConfirmadosCamp(almacen: string) {
    const pedidosAlmacenconfirmadosCamp = this.pedidosConfirmadosCamp[almacen];
   
    const modalRef = this.modalService.open(ModalDetallePedidosConfirmadosCampaComponent, {
      size: 'lg',
      backdrop: 'static',
    });

    modalRef.componentInstance.pedidos = [...pedidosAlmacenconfirmadosCamp];
    modalRef.componentInstance.pedidoActualizado.subscribe((resultado: any) => {
      const { idPedido, estado } = resultado;
      const pedido = this.pedidos.find((p) => p.idPedido === idPedido);
      if (pedido) pedido.estado = estado;
      this.agruparPorAlmacenConfirmadosCamp();
      
    });
  }

  get totalNotificaciones(): number {
  if (this.role === 'AlmaceneroCampamento') {
    return this.pedidosPendientes + this.pedidosConfirmadosCampList.length;
  }
  if (this.role === 'Almacenero') {
    return this.pedidosPendientes + this.pedidosConfirmadosList.length;
  }
  return this.pedidosPendientes;
}


////////////////////////notificacion stock bajo 
  abrirDetalleStockBajo(alerta: any) {
    console.log('Detalle de stock bajo:', alerta);

  
  }

}
