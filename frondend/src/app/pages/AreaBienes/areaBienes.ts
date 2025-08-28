import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RegistrarBienDto } from 'src/app/Dto/RegistroBienDto';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { RegistroBienService } from '../../Services/service/registroBIen.service';
import { CategoriaService } from '../../Services/service/categoriaBien.service';
import { ChangeDetectorRef } from '@angular/core';
import { NgbModule, NgbPaginationModule, NgbTypeaheadModule } from '@ng-bootstrap/ng-bootstrap';
import { RecargaService } from 'src/app/Services/Reload.service';
import { NgbModal, NgbModalConfig } from '@ng-bootstrap/ng-bootstrap';
import { ModalService } from '../../Services/service/modal.service';
import { AsignacionBien } from './asignacionBienes/ModalAsignacionSedePrincipal/asignacion-bien';
import { Modalactualizarbien } from './almacen/modalactualizarbien/modalactualizarbien';
import { RegistroBien } from './almacen/Modal-registro-bien/registro-bien';
import { TablaRegistrobienComponent } from './Tabla/tablaRegistrobien';
import { NgbOffcanvas } from '@ng-bootstrap/ng-bootstrap';
import { Offcanvas } from '../../components/offcanvas/offcanvas';
import { ModalSubirBien } from './almacen/modal-subir-bien/modal-subir-bien';

@Component({
  selector: 'app-areaBienes',
  standalone: true,
  imports: [
    FormsModule,
    NgbTypeaheadModule,
    NgbPaginationModule,
    ReactiveFormsModule,
    CommonModule,
    NgbModule,
    Offcanvas,
    RouterLink,
    RouterOutlet
],
  templateUrl: './areaBienes.html',
  styleUrls: ['./areaBienes.css'],
  providers: [NgbModalConfig, NgbModal],
})
export class AreaBines implements OnInit {
  ///-------servicios de injectados----////
  private _registroBienServicio = inject(RegistroBienService);
  private _categoriaService = inject(CategoriaService);

  ///////////////variables
  listaCategorias: { idCategoria: number; nombre: string }[] = [];
  listaRegistros: RegistrarBienDto[] = [];
  stockBajo: RegistrarBienDto[] = [];
  mostrarAlerta = true;
  // -------- Variables de paginación -------- //
  pageAlmacen = 1;
  pageSizeAlmacen = 5;
  collectionSizeAlmacen = 0;
  bienesAlmacen: RegistrarBienDto[] = [];
  bienesPaginados: RegistrarBienDto[] = [];

  constructor(
    config: NgbModalConfig,
    private modalService: NgbModal,
    private customModalService: ModalService,
    private router: Router,
    private fb: FormBuilder,
    private recargaService: RecargaService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.customModalService.abrirAsignacionBien$.subscribe(() => {
      this.abrirModalAsignacion();
    });

    this._registroBienServicio.stockBajo$.subscribe((data) => {
      this.stockBajo = data;
      this.mostrarAlerta = data.length > 0;
    });

    // cargar la alerta la primera vez
    this._registroBienServicio.getStockBajo();
  }

  ////////////Modal de asignacion de bienes
  abrirModalAsignacion() {
    const modalRef = this.modalService.open(AsignacionBien, {
      size: 'lg', // ancho grande
      backdrop: 'static', // para que no se cierre al hacer click afuera
    });

    // Si quieres pasarle datos al modal
    // modalRef.componentInstance.algunDato = '123';
    // Recoger resultado cuando se cierre
    modalRef.result.then(
      (resultado) => {
        if (resultado) {
          console.log('✅ Bien asignado:', resultado);
        }
      },
      () => {
        console.log('❌ Modal cerrado sin asignar');
      },
    );
  }

  AbrirRegistrarNuevo() {
    const modalRef = this.modalService.open(RegistroBien, {
      size: 'lg', // ancho grande
      backdrop: 'static', // que no se cierre al hacer click afuera
    });

    // Si quieres pasar datos al modal
    // modalRef.componentInstance.bienEncontrado = { id: 12, nombre: 'Martillo' };

    modalRef.result.then(
      (resultado) => {
        if (resultado) {
          console.log('✅ Bien asignado/actualizado:', resultado);
        }
      },
      () => {
        console.log('❌ Modal cerrado sin asignar/actualizar');
      },
    );
  }

  AbrirActualizar() {
    const modalRef = this.modalService.open(Modalactualizarbien, {
      size: 'lg', // ancho grande
      backdrop: 'static', // que no se cierre al hacer click afuera
    });

    // Si quieres pasar datos al modal
    // modalRef.componentInstance.bienEncontrado = { id: 12, nombre: 'Martillo' };

    modalRef.result.then(
      (resultado) => {
        if (resultado) {
          console.log('✅ Bien asignado/actualizado:', resultado);
        }
      },
      () => {
        console.log('❌ Modal cerrado sin asignar/actualizar');
      },
    );
  }

  SubirExcel() {
    const modalRef = this.modalService.open(ModalSubirBien, {
      size: 'lg', // ancho grande
      backdrop: 'static', // que no se cierre al hacer click afuera
    });

    // Si quieres pasar datos al modal
    // modalRef.componentInstance.bienEncontrado = { id: 12, nombre: 'Martillo' };

    modalRef.result.then(
      (resultado) => {
        if (resultado) {
          console.log('✅ Bien asignado/actualizado:', resultado);
        }
      },
      () => {
        console.log('❌ Modal cerrado sin asignar/actualizar');
      },
    );
  }
}
