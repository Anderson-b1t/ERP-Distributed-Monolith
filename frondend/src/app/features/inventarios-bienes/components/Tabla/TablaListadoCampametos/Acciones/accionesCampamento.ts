import { Component, Input, ChangeDetectorRef, inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  FormsModule,
  FormControl,
} from '@angular/forms';
import {
  NgbActiveModal,
  NgbModule,
  NgbPaginationModule,
  NgbTypeaheadModule,
} from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';

import { EmpleadoService } from '@/src/app/features/recursos-humanos/services/registroPersonal.service';
import { SedeService } from '@/src/app/features/infraestructura/services/Sede.service';
import { TipoSedeDto } from '@/src/app/features/infraestructura/Dto/TipoSedeDto';
import { SedeDto } from '@/src/app/features/infraestructura/Dto/SedeDto';
import { AlmacenDto } from '@/src/app/features/infraestructura/Dto/Almcacen.Dto';

import { EmpleadosDto } from '@/src/app/features/Aut/Dto/EmpleadosDto';
import { AsignarBienService } from '../../../../services/asignacion.service';
import {
  BienesSedeAlmacenDto,
  UpdateBienesSedeAlmacenDto,
} from '../../../../Dto/BienessedealmacenDto';
import { BienesSedeAlmacenService } from '../../../../services/bienessedealmacen.service';
import { finalize } from 'rxjs/operators';
import { MensajeService } from '../../../../services/eventos.service';
import { RecepcionBienesService } from '../../../../services/RecepcionBienes.service';
@Component({
  selector: 'app-ModaleditarCampamento',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    NgbTypeaheadModule,
    NgbPaginationModule,
  ],
  templateUrl: './ModaleditarCampamento.html',
})
export class ModalEditarAsignaCampamentocionComponent implements OnInit {
  @Input() asignacion!: BienesSedeAlmacenDto;

  form!: FormGroup;
  empleadosFiltrados: any[] = [];
  textoEmpleadoCtrl = new FormControl('');
  tipos: TipoSedeDto[] = [];
  sedes: SedeDto[] = [];
  almacenes: AlmacenDto[] = [];

  private sedeService = inject(SedeService);
  public activeModal = inject(NgbActiveModal);
  private bienesSedeAlmacenService = inject(BienesSedeAlmacenService);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);
  private mensajeService = inject(MensajeService);
   public serviceRecepcion = inject(RecepcionBienesService);

  ngOnInit(): void {
    this.form = this.fb.group({
      idBienes: [this.asignacion.idBienes, Validators.required],
      idAlmacen: [this.asignacion.idAlmacen, Validators.required],
      cantidad: [this.asignacion.cantidad, [Validators.required, Validators.min(1)]],
      fechaAsignacion: [
        this.formatToInputDate(this.asignacion.fechaAsignacion),
        Validators.required,
      ],
      estado: [this.asignacion.estado, Validators.required],
    });

    console.log('Asignación recibida:', this.asignacion);
  }

  onTipoChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    const tipoId = Number(select.value);

    if (!tipoId) {
      this.sedes = [];
      this.form.patchValue({ idAlmacen: null });
      return;
    }

    this.sedeService.getSedesPorTipo(tipoId).subscribe({
      next: (data) => {
        this.sedes = data;
        this.form.patchValue({ idAlmacen: null }); // limpiamos selección anterior
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err),
    });
  }

  guardar() {
    if (this.form.invalid) return;

    const dto: UpdateBienesSedeAlmacenDto = {
      idBsa: this.asignacion.idBsa,
      idBienes: this.form.value.idBienes,
      idAlmacen: this.form.value.idAlmacen,
      cantidad: this.form.value.cantidad,
      fechaAsignacion: new Date(this.form.value.fechaAsignacion).toISOString(),
      estado: this.form.value.estado,
    };

    console.log('DTO a enviar:', dto);

    this.bienesSedeAlmacenService.update(dto.idBsa, dto).subscribe({
      next: (mensaje) => {
        console.log('Respuesta del back:', mensaje);
        this.serviceRecepcion.getStockBajo();
        this.mensajeService.exito(mensaje); // Usa lo que diga el API
        this.activeModal.close(dto);
      },
      error: (err) => {
        console.error('Error en update:', err);
        this.mensajeService.error('Error al actualizar la asignación');
      },
    });
  }

  private formatToInputDate(fecha: string): string {
    return new Date(fecha).toISOString().slice(0, 16);
  }
}

@Component({
  selector: 'app-ModalEliminarCampamento',
  standalone: true,
  imports: [CommonModule, NgbModule],
  templateUrl: './ModalEliminarCampamento.html',
})
export class ModalEliminarAsignacionCampamentoComponent {
  @Input() asignacion!: BienesSedeAlmacenDto;

  cargando = false;

  private bienesSedeAlmacenService = inject(BienesSedeAlmacenService);
  public activeModal = inject(NgbActiveModal);
  private mensajeService = inject(MensajeService);
  private cdr = inject(ChangeDetectorRef);
    public serviceRecepcion = inject(RecepcionBienesService);

  cancelar() {
    this.activeModal.dismiss();
  }

  eliminar() {
    if (!this.asignacion) return;

    this.cargando = true;
    this.cdr.markForCheck();

    this.bienesSedeAlmacenService.delete(this.asignacion.idBsa).subscribe({
      next: () => {
        this.cargando = false;
        this.cdr.detectChanges();
        this.activeModal.close(true);
        this.serviceRecepcion.getStockBajo();
        this.mensajeService.exito('Se eliminó correctamente la asignación');
      },
      error: (err) => {
        console.error('[Modal] Error eliminando la asignación:', err);
        this.cargando = false;
        this.cdr.detectChanges();
        this.activeModal.close(false);
        this.mensajeService.error('No se pudo eliminar la asignación');
      },
    });
  }
}
