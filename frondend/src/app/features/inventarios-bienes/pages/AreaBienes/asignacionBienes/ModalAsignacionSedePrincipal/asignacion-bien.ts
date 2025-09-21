import { ChangeDetectorRef, Component, inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  FormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import {
  NgbModule,
  NgbActiveModal,
  NgbTypeaheadModule,
  NgbPaginationModule,
} from '@ng-bootstrap/ng-bootstrap';
import { FormControl } from '@angular/forms';
import { RegistrarBienDto } from 'src/app/features/inventarios-bienes/Dto/RegistroBienDto';
import { MensajeService } from 'src/app/features/inventarios-bienes/services/eventos.service';
import { TipoSedeDto } from '@/src/app/features/infraestructura/Dto/TipoSedeDto';
import { SedeDto } from '@/src/app/features/infraestructura/Dto/SedeDto';
import { SedeService } from '@/src/app/features/infraestructura/services/Sede.service';
import { CreateAsignarBienDto } from '../../../../Dto/AsignarBienDto';
import { AsignarBienService } from '../../../../services/asignacion.service';
import { EmpleadoService } from '@/src/app/features/recursos-humanos/services/registroPersonal.service';
import { RecepcionBinesDto } from '../../../../Dto/RecepcionBinesDto';
import { AuthService } from '@/src/app/features/Aut/services/Auth.service';
import { RecepcionEventService } from '@/src/app/features/Campamentos/services/RecepcionEvent.service';

@Component({
  selector: 'app-asignacion-bien',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgbModule,
    NgbTypeaheadModule,
    NgbPaginationModule,
  ],
  templateUrl: './asignacion-bien.html',
  styleUrls: ['./asignacion-bien.css'],
})
export class AsignacionBien {
  tipos: TipoSedeDto[] = [];
  sedes: SedeDto[] = [];

  empleadosFiltrados: any[] = [];
  textoEmpleado: string | null = '';
sedeDelAlmacen: SedeDto | null = null;

  formularioAsignarBien!: FormGroup;
  bienEncontrado: RecepcionBinesDto | null = null;
  textoEmpleadoCtrl = new FormControl('');
  idAlmacen!: number;
  sedePrincipal: TipoSedeDto | null = null;
  almacenesSedePrincipal: SedeDto[] = [];

  private empleadoService = inject(EmpleadoService);
  private sedeService = inject(SedeService);
  private asignarBienService = inject(AsignarBienService);
  private mensajeService = inject(MensajeService);
  public activeModal = inject(NgbActiveModal);

  constructor(
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private authService: AuthService,
        private recepcionEvent: RecepcionEventService,
  ) {
    this.formularioAsignarBien = this.fb.group({
      idBienes: [null, Validators.required],
      idEmpleado: [null, Validators.required],
      tipoSeleccionado: [null], // idTipoSede
      idAlmacen: [null, Validators.required], // idSede
      cantidadEntregada: [0, [Validators.required, Validators.min(1)]],
      fechaAsignacion: [new Date().toISOString(), Validators.required],
      fechaDevolucion: [null],
    });
  }

  ngOnInit() {
    // Obtener idAlmacen del usuario logueado
    const almacenId = this.authService.getIdAlmacen();
    if (!almacenId) {
      console.error('No se encontró el almacén del usuario logueado.');
      return;
    }
    this.idAlmacen = almacenId;

    // Obtener la sede asociada al almacén
    this.sedeService.getSedePorAlmacen(this.idAlmacen).subscribe({
      next: (sede: SedeDto) => {
         this.sedeDelAlmacen = sede; 
        console.log('Sede del almacén logueado:', sede);

        // Obtener todos los tipos de sede y filtrar
        this.sedeService.getTipos().subscribe({
          next: (tipos: TipoSedeDto[]) => {
            const tipo = tipos.find((t) => t.idTipoSede === sede.idTipoSede);
            this.sedePrincipal = tipo ?? null;
            this.cdr.detectChanges();
            console.log('Tipo de sede asignado:', this.sedePrincipal);

            // 🔹 Lógica de select según tipo de sede
            if (this.sedePrincipal?.nombre.toLowerCase().includes('campamento')) {
              // Si es campamento, solo traer la sede asociada al almacen del usuario
              this.almacenesSedePrincipal = [sede];
            } else {
              // Si es sede principal, traer todas las sedes de ese tipo
              this.sedeService.getSedesPorTipo(this.sedePrincipal!.idTipoSede).subscribe({
                next: (sedes) => {
                  this.almacenesSedePrincipal = sedes;
                  this.cdr.detectChanges();
                },
                error: (err) => console.error('Error cargando sedes de tipo:', err),
              });
            }

            // Patch del formulario
            this.formularioAsignarBien.patchValue({
              idAlmacen: this.idAlmacen,
              idBienes: this.bienEncontrado?.id_Bienes ?? null,
            });

            this.cdr.detectChanges();
          },
          error: (err) => console.error('Error cargando tipos de sede:', err),
        });
      },
      error: (err) => console.error('Error al cargar la sede del almacén:', err),
    });

    // Suscripción al control de búsqueda de empleado
    this.textoEmpleadoCtrl.valueChanges.subscribe((valor) => {
      this.textoEmpleado = valor || '';
      this.buscarEmpleado();
    });
  }

  // Cargar tipos de sede
  cargarTipos() {
    this.sedeService.getTipos().subscribe({
      next: (data) => {
        this.tipos = data;
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err),
    });
  }

  cargarSedePrincipal() {
    this.sedeService.getTipos().subscribe({
      next: (tipos) => {
        const sedePrincipalEncontrada = tipos.find(
          (tipo) =>
            tipo.nombre.toLowerCase().includes('principal') ||
            tipo.nombre.toLowerCase().includes('pincipal'),
        );

        this.sedePrincipal = sedePrincipalEncontrada || null;

        if (this.sedePrincipal) {
          this.sedeService.getSedesPorTipo(this.sedePrincipal.idTipoSede).subscribe({
            next: (sedes) => {
              this.almacenesSedePrincipal = sedes;

              // ✅ Seleccionar automáticamente el primer almacén
              if (this.almacenesSedePrincipal.length > 0) {
                this.formularioAsignarBien.patchValue({
                  idAlmacen: this.almacenesSedePrincipal[0].idSede,
                });
              }

              this.cdr.detectChanges();
            },
            error: (err) => console.error('Error cargando almacenes:', err),
          });
        } else {
          console.warn('⚠️ No se encontró la sede principal');
          this.almacenesSedePrincipal = [];
        }
      },
      error: (err) => console.error('Error cargando tipos:', err),
    });
  }

  // Cuando cambia el tipo de sede
  onTipoChange() {
    const tipoId = this.formularioAsignarBien.get('tipoSeleccionado')?.value;
    console.log('ID de tipo seleccionado:', tipoId);

    if (tipoId != null && tipoId !== 0) {
      this.sedeService.getSedesPorTipo(tipoId).subscribe({
        next: (data) => {
          console.log('Sedes recibidas del API:', data);
          this.sedes = data;
          this.formularioAsignarBien.patchValue({ idAlmacen: null });
          this.cdr.detectChanges();
        },
        error: (err) => console.error(err),
      });
    } else {
      this.sedes = [];
      this.formularioAsignarBien.patchValue({ idAlmacen: null });
    }
  }

  // Buscar empleado
  // Buscar empleado
  buscarEmpleado() {
    if (!this.textoEmpleado || this.textoEmpleado.length < 2) {
      this.empleadosFiltrados = [];
      return;
    }

    this.empleadoService.getEmpleadosAasignarBien().subscribe(
      (empleados) => {
        console.log('Empleados crudos recibidos del API:', empleados); // <-- Aquí ves todo lo que llega

        // 🔹 Mapear Id_Empleado -> idEmpleado
        const empleadosMapeados = empleados.map((e: any) => ({
          ...e,
          idEmpleado: e.id_Empleado,
        }));

        const texto = (this.textoEmpleado ?? '').toLowerCase();

        this.empleadosFiltrados = empleadosMapeados.filter(
          (e: any) =>
            e.dni.includes(texto) ||
            e.nombres.toLowerCase().includes(texto) ||
            e.apellidos.toLowerCase().includes(texto),
        );

        console.log('Empleados filtrados:', this.empleadosFiltrados); // <-- Resultado filtrado
        this.cdr.detectChanges();
      },
      (err) => console.error('Error al traer empleados:', err),
    );
  }

  // Seleccionar empleado
  seleccionarEmpleado(emp: any) {
    // 🔹 Patch al formulario usando la propiedad correcta del DTO de AsignarBien
    this.formularioAsignarBien.patchValue({
      idEmpleado: emp.idEmpleado, // <-- ya no id_Empleado
    });

    // Mostrar el empleado seleccionado en el input de búsqueda
    this.textoEmpleadoCtrl.setValue(`${emp.nombres} ${emp.apellidos} (${emp.dni})`);

    // Ocultar la lista de sugerencias
    this.empleadosFiltrados = [];

    this.cdr.detectChanges();

    console.log('ID empleado seleccionado:', this.formularioAsignarBien.value.idEmpleado);
  }

  // Asignar bien
 onAsignarBien() {
  if (this.formularioAsignarBien.invalid) {
    this.mensajeService.error('Complete todos los campos requeridos');
    return;
  }

  const asignacion: CreateAsignarBienDto = {
    idBienes: this.formularioAsignarBien.value.idBienes,
    idEmpleado: this.formularioAsignarBien.value.idEmpleado,
    idAlmacen: this.idAlmacen, // ✅ almacén logueado
    cantidadEntregada: this.formularioAsignarBien.value.cantidadEntregada,
    fechaAsignacion: this.formularioAsignarBien.value.fechaAsignacion,
    fechaDevolucion: this.formularioAsignarBien.value.fechaDevolucion,
  };


  const asignacioncampamento = {
  idBienes: this.formularioAsignarBien.value.idBienes,
  idEmpleado: this.formularioAsignarBien.value.idEmpleado,
  idAlmacen: this.idAlmacen, 
  cantidadEntregada: this.formularioAsignarBien.value.cantidadEntregada,
  fechaAsignacion: this.formularioAsignarBien.value.fechaAsignacion,
  fechaDevolucion: this.formularioAsignarBien.value.fechaDevolucion,
};

  console.log('📤 Enviando asignación al backend:', asignacion);

  // ✅ Validar según el tipo de sede del almacén logueado
  if (this.sedeDelAlmacen?.idTipoSede === 2) {
    // 👉 Campamento
    this.asignarBienService.CrearasignacionCampamento(asignacioncampamento, this.idAlmacen).subscribe({
      next: () => {
        if (this.bienEncontrado) {
          this.bienEncontrado.cantidadTotal -= asignacion.cantidadEntregada;
        }

        this.mensajeService.exito('Bien asignado en campamento correctamente ✅');
        this.recepcionEvent.emitirStockBajo(this.idAlmacen);
        this.activeModal.close(asignacion);
      },
      error: () => this.mensajeService.error('No se pudo asignar el bien en campamento ❌'),
    });
  } else if (this.sedeDelAlmacen?.idTipoSede === 1) {
    // 👉 Sede Principal
    this.asignarBienService.createAsignacion(asignacion).subscribe({
      next: () => {
        if (this.bienEncontrado) {
          this.bienEncontrado.cantidadTotal -= asignacion.cantidadEntregada;
        }
        this.mensajeService.exito('Bien asignado correctamente ✅');
        this.activeModal.close(asignacion);
      },
      error: () => this.mensajeService.error('No se pudo asignar el bien ❌'),
    });
  } else {
    this.mensajeService.error('Tipo de sede no válido ❌');
  }
}

}
