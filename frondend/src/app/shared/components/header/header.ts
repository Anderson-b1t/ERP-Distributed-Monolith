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
import { ModalPedidosComponent } from './Modals/pedidos';
import { RecepcionEventService } from '@/src/app/features/Campamentos/services/RecepcionEvent.service';
import { PedidosBienesDto } from '@/src/app/features/Campamentos/Dto/pedido';
import { groupBy } from 'lodash';
import { ModalDetallePedidosComponent } from './Modals/ModalDetallePedidoComponent';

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
  imports: [CommonModule, FormsModule, PerfilUsuario,  RouterLink,],
  templateUrl: './header.html',
  styleUrls: ['./header.css'],
})
export class Header implements OnInit {
  notifications: Notification[] = [];

  pedidos: PedidosBienesDto[] = [];
  pedidosPorAlmacen: { [key: string]: PedidosBienesDto[] } = {};
  almacenesKeys: string[] = [];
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

    //////pedidos x almacen 
    this.pedidosService.pedidos$.subscribe((pedidos) => {
      this.pedidos = pedidos;
       console.log('PEDIDOS RECIBIDOS:', pedidos);
      this.agruparPorAlmacen();
      this.cdr.detectChanges();
    });

    this.pedidosService.cargarPedidos(this.idAlmacen).subscribe();

    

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
    if (this.pedidosPendientes === 0) {
      // Mostrar mensaje sin abrir el modal
      this.mensajeService.info('No tienes mensajes pendientes.');
      return;
    }

    this.isOpen = !this.isOpen;
  }

private agruparPorAlmacen() {
  let pedidosFiltrados: PedidosBienesDto[] = [];

  if (this.role === 'Administrador' && !this.idAlmacen) {
    // Administrador sin almacén ve todos los pedidos pendientes
    pedidosFiltrados = this.pedidos.filter((p) => p.estado === 'Pendiente');
    console.log('Administrador sin almacén, pedidos filtrados:', pedidosFiltrados);
  } else {
    // Usuario normal: solo pedidos pendientes de su almacén
    pedidosFiltrados = this.pedidos.filter(
      (p) => p.estado === 'Pendiente' && p.idAlmacenCentral === this.idAlmacen
    );
        console.log('Usuario normal, pedidos filtrados:', pedidosFiltrados);
  }

  this.pedidosPorAlmacen = groupBy(
    pedidosFiltrados,
    (p) => `Almacén ${p.idAlmacenSolicitante}`
  ) as { [key: string]: PedidosBienesDto[] };
    console.log('Pedidos agrupados por almacén:', this.pedidosPorAlmacen);

  this.almacenesKeys = Object.keys(this.pedidosPorAlmacen).filter(
    (key) => this.pedidosPorAlmacen[key].length > 0
  );

  this.pedidosPendientes = pedidosFiltrados.length;
}



  verPedidos(almacen: string) {
    // Aquí puedes mostrar un detalle, o navegar a otra página
    console.log('Ver pedidos del', almacen, this.pedidosPorAlmacen[almacen]);
  }

  // Cerrar si haces clic fuera
  @HostListener('document:click', ['$event'])
  clickOutside(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.dropdown')) {
      this.isOpen = false;
    }
  }

  //////////
  abrirDetallePedidos(almacen: string) {
    const pedidosAlmacen = this.pedidosPorAlmacen[almacen];

    // Marcar todos como leídos
    pedidosAlmacen.forEach((p) => {
      if (!p.leido) {
        this.pedidosService.marcarLeido(p.idPedido).subscribe();
      }
    });

    const modalRef = this.modalService.open(ModalDetallePedidosComponent, {
      size: 'lg',
      backdrop: 'static',
    });

    // Pasar pedidos al modal
    modalRef.componentInstance.pedidos = [...pedidosAlmacen];

    // 🔥 Escuchar cada actualización de pedidos dentro del modal
    modalRef.componentInstance.pedidoActualizado.subscribe((resultado: any) => {
      const { idPedido, estado } = resultado;

      // Actualizo el estado en la lista local del padre
      const pedido = this.pedidos.find((p) => p.idPedido === idPedido);
      if (pedido) pedido.estado = estado;

      // Reagrupar para refrescar la vista
      this.agruparPorAlmacen();
    });
  }
}
