import { RegistrarBienDto } from 'src/app/features/inventarios-bienes/Dto/RegistroBienDto';
import { MensajeService } from 'src/app/features/inventarios-bienes/services/eventos.service';
import { RecargaService } from 'src/app/features/inventarios-bienes/services/Reload.service';
import { CategoriaService } from 'src/app/features/inventarios-bienes/services/categoriaBien.service';
import { RegistroBienService } from 'src/app/features/inventarios-bienes/services/registroBIen.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, TemplateRef, ViewChild } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import {
  NgbModal,
  NgbModalConfig,
  NgbModule,
  NgbPaginationModule,
  NgbTypeaheadModule,
} from '@ng-bootstrap/ng-bootstrap';

import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-asignacion-bien',
  imports: [
    NgbModule,
    FormsModule,
    NgbTypeaheadModule,
    NgbPaginationModule,
    ReactiveFormsModule,
    CommonModule,
  ],
  templateUrl: './asignacion-bien.html',
  styleUrl: './asignacion-bien.css',
  standalone: true,
})
export class AsignacionBien {

  sedeSeleccionada: 'Principal' | 'Campamentos' | null = null;
/////datos prueva 
campamentosDisponibles = [
  { id: 1, nombre: 'Campamento A' },
  { id: 2, nombre: 'Campamento B' },
  { id: 3, nombre: 'Campamento C' },
];



  private _registroBienServicio = inject(RegistroBienService);
  private _eventservice = inject(MensajeService);
  public activeModal = inject(NgbActiveModal);

  formularioAsignarBien!: FormGroup;
  bienEncontrado: RegistrarBienDto | null = null;

  constructor(private fb: FormBuilder) {
    this.formularioAsignarBien = this.fb.group({
      idBienes: [null, Validators.required],
      idEmpleados: [null, Validators.required],
      cantidadEntregada: [0, [Validators.required, Validators.min(1)]],
      fechaAsignacion: [new Date().toISOString().substring(0, 10), Validators.required],
      fechaDevolucion: [null],
    });
  }

  ngOnInit() {
    if (this.bienEncontrado) {
      this.formularioAsignarBien.patchValue({
        idBienes: this.bienEncontrado.idBienes,
        cantidadEntregada: 0,
      });
    }
  }

  // Método principal de asignación
  onAsignarBien() {
    const idBien = this.bienEncontrado?.idBienes;
    const cantidad = this.formularioAsignarBien.value.cantidadEntregada;

    if (idBien == null || cantidad == null) {
      this._eventservice.error('Faltan datos para asignar el bien');
      return;
    }

    // Descontamos del stock
    this._registroBienServicio.updateStock(idBien, -cantidad).subscribe({
      next: () => {
        // Actualiza localmente el stock visible en la tabla
        if (this.bienEncontrado) {
          this.bienEncontrado.cantidadTotal -= cantidad;
        }

        this._eventservice.exito('Bien asignado correctamente');
        this.activeModal.close(this.formularioAsignarBien.value);
      },
      error: () => this._eventservice.error('No se pudo asignar el bien'),
    });
  }


  
seleccionarSede(sede: 'Principal' | 'Campamentos') {
  this.sedeSeleccionada = sede;

  if (sede === 'Principal') {
    // Limpiar selección de campamento
    this.formularioAsignarBien.patchValue({ campamentoId: null });
  }
}
}
