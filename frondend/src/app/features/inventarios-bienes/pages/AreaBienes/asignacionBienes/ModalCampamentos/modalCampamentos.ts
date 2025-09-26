import { Component, Input, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import {
  NgbActiveModal,
  NgbModule,
  NgbPaginationModule,
  NgbTypeaheadModule,
} from '@ng-bootstrap/ng-bootstrap';
import { RecepcionBinesDto } from '../../../../Dto/RecepcionBinesDto';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

import { MensajeService } from '../../../../services/eventos.service';

import { AsignarBienService } from '../../../../services/asignacion.service';
import { SedeService } from '@/src/app/features/infraestructura/services/Sede.service';
import { AlmacenDto } from '@/src/app/features/infraestructura/Dto/Almcacen.Dto';
import { BienCantidadDto, TransferirBienesDto } from '../../../../Dto/AsignarBienDto';
import { AlmacenService } from '@/src/app/features/infraestructura/services/Almacen.service';
import { AuthService } from '@/src/app/features/Aut/services/Auth.service';

@Component({
  selector: 'app-modal-campamentos-asignacion',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    NgbTypeaheadModule,
    NgbPaginationModule,
  ],
  template: `
    <div class="modal-header bg-primary text-white">
      <h4 class="modal-title">Transferir a Campamentos</h4>
      <button
        type="button"
        class="btn-close btn-close-white"
        (click)="activeModal.dismiss()"
      ></button>
    </div>

    <div class="modal-body">
      <div *ngIf="bienesSeleccionados && bienesSeleccionados.length > 0">
        <h5 class="mb-3">Bienes seleccionados ({{ bienesSeleccionados.length }}):</h5>

        <div class="table-responsive">
          <table class="table table-striped table-bordered">
            <thead class="table-dark">
              <tr>
                <th>Nombre</th>
                <th>Código</th>
                <th>Stock Disponible</th>
                <th>Cantidad a Transferir</th>
                <th>Observacion</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let bien of bienesSeleccionados; let i = index">
                <td>{{ bien.nombre.split(' ').slice(0, 8).join(' ') }}</td>

                <td>{{ bien.codigo }}</td>
                <td class="text-center">{{ bien.cantidadTotal }}</td>
                <td>
                  <input
                    type="number"
                    class="form-control form-control-sm"
                    [max]="bien.cantidadTotal"
                    min="0"
                    [(ngModel)]="cantidadesTransferir[i]"
                    (change)="validarCantidad(i)"
                    name="cantidad-{{ i }}"
                  />
                </td>
                <td class="text-center">
                  <textarea
                    [(ngModel)]="observaciones[i]"
                    rows="2"
                    cols="20"
                    placeholder="Ingrese observación..."
                    class="form-control"
                    name="observacion-{{ i }}"
                  ></textarea>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="row mt-3">
          <div class="col-md-6">
            <label for="almacenOrigen" class="form-label">Almacén Origen (Sede Principal):</label>
            <select
              class="form-select"
              id="almacenOrigen"
              [(ngModel)]="almacenOrigenId"
              [disabled]="cargandoAlmacenes"
            >
              <option value="">Seleccionar almacén origen</option>
              <option *ngFor="let almacen of almacenesSedePrincipal" [value]="almacen.id_Almacen">
                {{ almacen.nombre }}
              </option>
            </select>
            <div *ngIf="cargandoAlmacenes" class="text-info small">Cargando almacenes...</div>
          </div>

          <div class="col-md-6">
            <label for="almacenDestino" class="form-label">Almacén Destino (Campamento):</label>
            <select
              class="form-select"
              id="almacenDestino"
              [(ngModel)]="almacenDestinoId"
              [disabled]="cargandoAlmacenes"
            >
              <option value="null">Seleccionar almacén destino</option>
              <option *ngFor="let almacen of almacenesCampamento" [value]="almacen.id_Almacen">
                {{ almacen.nombre }}
              </option>
            </select>
            <div *ngIf="cargandoAlmacenes" class="text-info small">Cargando almacenes...</div>
          </div>
        </div>

        <div class="row mt-3">
          <div class="col-md-6">
            <label for="fechaTransferencia" class="form-label">Fecha de transferencia:</label>
            <input
              type="date"
              class="form-control"
              id="fechaTransferencia"
              [(ngModel)]="fechaTransferencia"
            />
          </div>
        </div>

        <div
          *ngIf="!bienesSeleccionados || bienesSeleccionados.length === 0"
          class="alert alert-warning"
        >
          No hay bienes seleccionados para transferir.
        </div>

        <!-- Mensajes de estado -->
        <div *ngIf="cargando" class="alert alert-info mt-3">
          <i class="bi bi-arrow-repeat spinner"></i> Procesando transferencia...
        </div>

        <div *ngIf="mensajeError" class="alert alert-danger mt-3">
          <i class="bi bi-exclamation-triangle"></i> {{ mensajeError }}
        </div>
      </div>

      <div class="modal-footer">
        <button
          type="button"
          class="btn btn-secondary"
          (click)="activeModal.dismiss()"
          [disabled]="cargando"
        >
          <i class="bi bi-x-circle"></i> Cancelar
        </button>
        <button
          type="button"
          class="btn btn-primary"
          (click)="realizarTransferencia()"
          [disabled]="!formularioValido() || cargando"
        >
          <i class="bi bi-check-circle"></i> Transferir
        </button>
      </div>
    </div>
  `,
  styles: [
    `
      .modal-body {
        max-height: 60vh;
        overflow-y: auto;
      }
      .table th {
        font-size: 0.9rem;
      }
      .spinner {
        animation: spin 1s linear infinite;
      }
      @keyframes spin {
        from {
          transform: rotate(0deg);
        }
        to {
          transform: rotate(360deg);
        }
      }
    `,
  ],
})
export class ModalCampamentosAsignacion implements OnInit {
  @Input() bienesSeleccionados: RecepcionBinesDto[] = [];

  // Servicios
  private asignarBienService = inject(AsignarBienService);
  private mensajeService = inject(MensajeService);
  private almacenService = inject(AlmacenService);
  private sedeService = inject(SedeService);

  // Almacenes
  almacenesSedePrincipal: AlmacenDto[] = [];
  almacenesCampamento: AlmacenDto[] = [];
  todosAlmacenes: AlmacenDto[] = [];

  // Variables del formulario
  almacenOrigenId: number | null = null;
  almacenDestinoId: number | null = null;
  fechaTransferencia: string = '';

  cantidadesTransferir: number[] = [];

  // Estado
  cargando: boolean = false;
  cargandoAlmacenes: boolean = false;
  mensajeError: string = '';
  observaciones: string[] = [];

  constructor(
    public activeModal: NgbActiveModal,
    private cdr: ChangeDetectorRef,
    private authService: AuthService,
  ) {}

  ngOnInit() {
    this.observaciones = new Array(this.bienesSeleccionados.length).fill('');

    // Inicializar el array de cantidades
    this.cantidadesTransferir = new Array(this.bienesSeleccionados.length).fill(null);

    // Establecer fecha mínima como hoy
    this.fechaTransferencia = new Date().toISOString().split('T')[0];

    // Cargar almacenes automáticamente
    this.cargarAlmacenesFiltrados();

    // Forzar detección de cambios después de inicializar
    setTimeout(() => {
      this.cdr.detectChanges();
    }, 100);
  }

  // Método para cargar y filtrar almacenes
  cargarAlmacenesFiltrados() {
    this.cargandoAlmacenes = true;

    // Primero cargar todos los almacenes
    this.almacenService.getAll().subscribe({
      next: (almacenes: AlmacenDto[]) => {
        this.todosAlmacenes = almacenes;

        // Luego cargar los tipos de sede para filtrar
        this.sedeService.getTipos().subscribe({
          next: (tiposSede) => {
            // Encontrar IDs de tipos de sede
            const sedePrincipalTipo = tiposSede.find(
              (t) =>
                t.nombre.toLowerCase().includes('principal') ||
                t.nombre.toLowerCase().includes('pincipal'),
            );

            const campamentoTipo = tiposSede.find((t) =>
              t.nombre.toLowerCase().includes('campamento'),
            );

            if (sedePrincipalTipo && campamentoTipo) {
              // Cargar sedes de cada tipo para luego filtrar almacenes
              this.sedeService.getSedesPorTipo(sedePrincipalTipo.idTipoSede).subscribe({
                next: (sedesPrincipal) => {
                  this.sedeService.getSedesPorTipo(campamentoTipo.idTipoSede).subscribe({
                    next: (sedesCampamento) => {
                      // Filtrar almacenes por sede principal
                      this.almacenesSedePrincipal = this.todosAlmacenes.filter((almacen) =>
                        sedesPrincipal.some((sede) => sede.idSede === almacen.id_Sede),
                      );

                      // Filtrar almacenes por campamentos
                      this.almacenesCampamento = this.todosAlmacenes.filter((almacen) =>
                        sedesCampamento.some((sede) => sede.idSede === almacen.id_Almacen),
                      );

                      // Auto-seleccionar el primer almacén de sede principal si hay solo uno
                      if (this.almacenesSedePrincipal.length === 1) {
                        this.almacenOrigenId = this.almacenesSedePrincipal[0].id_Almacen;
                      }

                      this.cargandoAlmacenes = false;
                      this.cdr.detectChanges();
                    },
                    error: (err) => {
                      console.error('Error cargando sedes campamento:', err);
                      this.cargandoAlmacenes = false;
                    },
                  });
                },
                error: (err) => {
                  console.error('Error cargando sedes principal:', err);
                  this.cargandoAlmacenes = false;
                },
              });
            } else {
              console.error('No se encontraron los tipos de sede necesarios');
              this.cargandoAlmacenes = false;
            }
          },
          error: (err) => {
            console.error('Error cargando tipos de sede:', err);
            this.cargandoAlmacenes = false;
          },
        });
      },
      error: (err) => {
        console.error('Error cargando almacenes:', err);
        this.mensajeService.error('Error al cargar los almacenes');
        this.cargandoAlmacenes = false;
      },
    });
  }

  validarCantidad(index: number) {
    const maxCantidad = this.bienesSeleccionados[index].cantidadTotal || 0;
    if (this.cantidadesTransferir[index] > maxCantidad) {
      this.cantidadesTransferir[index] = maxCantidad;
    }
    if (this.cantidadesTransferir[index] < 0) {
      this.cantidadesTransferir[index] = 0;
    }
  }

  formularioValido(): boolean {
    const algunaCantidadValida = this.cantidadesTransferir.some((cantidad) => cantidad > 0);
    return (
      this.almacenOrigenId !== null &&
      this.almacenDestinoId !== null &&
      this.fechaTransferencia !== '' &&
      algunaCantidadValida
    );
  }

  realizarTransferencia() {
    // 1️⃣ Validar formulario
    if (!this.formularioValido()) {
      this.mensajeService.error(
        'Complete todos los campos requeridos y asegúrese de ingresar cantidades mayores a cero.',
      );
      return;
    }

    this.cargando = true;
    this.cdr.detectChanges();
    this.mensajeError = '';

    // 2️⃣ Obtener idEmpleado del AuthService
    const idEmpleado = this.authService.getUsuarioActual()?.id_Empleado;
    if (!idEmpleado) {
      this.mensajeService.error('No se pudo determinar el empleado logueado');
      this.cargando = false;
      return;
    }

    // 3️⃣ Convertir IDs de almacén a número (por si vinieran como string)
    const idAlmacenOrigenNum = Number(this.almacenOrigenId);
    const idAlmacenDestinoNum = Number(this.almacenDestinoId);

    // 4️⃣ Preparar lista de bienes a transferir (solo >0)
    const bienesTransferir: BienCantidadDto[] = this.bienesSeleccionados
      .map((bien, index) => ({
        idBien: bien.id_Bienes,
        cantidad: Number(this.cantidadesTransferir[index] || 0),
        observacion: this.observaciones[index] || null,
      }))
      .filter((bien) => bien.cantidad > 0);

    if (bienesTransferir.length === 0) {
      this.mensajeService.error('Seleccione al menos una cantidad válida para transferir.');
      this.cargando = false;
      return;
    }

    // 5️⃣ Construir DTO final
   const transferenciaDto: TransferirBienesDto = {
    idAlmacenOrigen: idAlmacenOrigenNum,
    idAlmacenDestino: idAlmacenDestinoNum,
    bienes: bienesTransferir,
  };


    console.log('DTO preparado para backend:', transferenciaDto);

    // 6️⃣ Enviar al backend
    this.asignarBienService.transferirBienes(transferenciaDto).subscribe({
      next: (response) => {
        this.cargando = false;
        this.cdr.detectChanges();
        this.mensajeService.exito('Transferencia realizada con éxito');
        this.activeModal.close({
          exitoso: true,
          mensaje: response.mensaje || 'Transferencia completada',
          transferencia: transferenciaDto,
        });
      },
      error: (error) => {
        this.cargando = false;
        this.cdr.detectChanges();
        this.mensajeError = error.error?.mensaje || 'Error al realizar la transferencia';
        this.mensajeService.error(this.mensajeError);
        console.error('Error en transferencia:', error);
      },
    });
  }
}
