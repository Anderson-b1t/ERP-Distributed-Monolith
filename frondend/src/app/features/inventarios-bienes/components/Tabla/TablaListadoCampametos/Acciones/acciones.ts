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
import { MensajeService } from '@/src/app/core/services/eventos.service';
import { EmpleadosDto } from '@/src/app/features/Aut/Dto/EmpleadosDto';
import { AsignarBienService } from '../../../../services/asignacion.service';
import { BienesSedeAlmacenDto, UpdateBienesSedeAlmacenDto } from '../../../../Dto/BienessedealmacenDto';
import { BienesSedeAlmacenService } from '../../../../services/bienessedealmacen.service';

@Component({
  selector: 'app-modal-editar-asignacionCampamento',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    NgbTypeaheadModule,
    NgbPaginationModule,
  ],
  templateUrl: './Modaleditar.html',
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
  private bienesSedeAlmacenService=inject(BienesSedeAlmacenService);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);
  private mensajeService = inject(MensajeService);



  ngOnInit(): void {
  this.form = this.fb.group({
    idBienes: [this.asignacion.idBienes, Validators.required],
    idAlmacen: [this.asignacion.idAlmacen, Validators.required],
    cantidad: [this.asignacion.cantidad, [Validators.required, Validators.min(1)]],
    fechaAsignacion: [this.formatToInputDate(this.asignacion.fechaAsignacion), Validators.required],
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
    fechaAsignacion: this.form.value.fechaAsignacion,
    estado: this.form.value.estado,
  };

  console.log('DTO a enviar:', dto);

  this.bienesSedeAlmacenService.update(dto.idBsa, dto).subscribe({
    next: () => {
      this.mensajeService.exito('Se actualizó con éxito la asignación');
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
  selector: 'app-modal-eliminar-asignacion',
 standalone: true,
  imports: [CommonModule, NgbModule],
  templateUrl: './ModalEliminar.html',
})
export class ModalEliminarAsignacionCampamentoComponent {
  @Input() asignacion!: BienesSedeAlmacenDto;

  cargando = false;

  private bienesSedeAlmacenService = inject(BienesSedeAlmacenService);
  public activeModal = inject(NgbActiveModal);
  private mensajeService = inject(MensajeService);

 

  cancelar() {
    this.activeModal.dismiss();
  }

  eliminar() {
    if (!this.asignacion) return;

    this.cargando = true;

    this.bienesSedeAlmacenService.delete(this.asignacion.idBsa).subscribe({
      next: () => {
        this.cargando = false;
        this.mensajeService.exito('Se eliminó correctamente la asignación');
        this.activeModal.close(true); 
      },
      error: (err) => {
        console.error('Error eliminando la asignación:', err);
        this.cargando = false;
        this.mensajeService.error('No se pudo eliminar la asignación.');
      },
    });
  }



}