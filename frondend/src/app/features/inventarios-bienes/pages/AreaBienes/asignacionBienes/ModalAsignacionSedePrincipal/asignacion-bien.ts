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

  formularioAsignarBien!: FormGroup;
  bienEncontrado: RecepcionBinesDto | null = null;
  textoEmpleadoCtrl = new FormControl('');

sedePrincipal: TipoSedeDto | null=null;
  almacenesSedePrincipal: SedeDto[] = [];

  private empleadoService = inject(EmpleadoService);
  private sedeService = inject(SedeService);
  private asignarBienService = inject(AsignarBienService);
  private mensajeService = inject(MensajeService);
  public activeModal = inject(NgbActiveModal);

  constructor(
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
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
    if (this.bienEncontrado) {
      this.formularioAsignarBien.patchValue({
        idBienes: this.bienEncontrado.id_Bienes, // ✅ ya queda cargado en el form
        idAlmacen: this.bienEncontrado.idAlmacen, // opcional si lo necesitas
      });

      console.log('🟢 ID del bien cargado en el formulario:', this.bienEncontrado.id_Bienes);
    }

    this.textoEmpleadoCtrl.valueChanges.subscribe((valor) => {
      this.textoEmpleado = valor || '';
      this.buscarEmpleado();
    });

    // 🔹 Escuchar cambios de todo el formulario
    this.formularioAsignarBien.valueChanges.subscribe((val) => {
      console.log('📋 Valores actuales del formulario:', val);
      console.log('✅ ¿Es válido?:', this.formularioAsignarBien.valid);

      // Ver campo por campo
      Object.keys(this.formularioAsignarBien.controls).forEach((campo) => {
        const control = this.formularioAsignarBien.get(campo);
        console.log(`👉 ${campo}: valor =`, control?.value, ' | válido =', control?.valid);
      });
    });
  this.cargarSedePrincipal();
    this.cargarTipos();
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
      const sedePrincipalEncontrada = tipos.find(tipo => 
        tipo.nombre.toLowerCase().includes('principal') || 
        tipo.nombre.toLowerCase().includes('pincipal')
      );
      
      this.sedePrincipal = sedePrincipalEncontrada || null;
      
      if (this.sedePrincipal) {
        this.sedeService.getSedesPorTipo(this.sedePrincipal.idTipoSede).subscribe({
          next: (sedes) => {
            this.almacenesSedePrincipal = sedes;
            
            // ✅ Seleccionar automáticamente el primer almacén
            if (this.almacenesSedePrincipal.length > 0) {
              this.formularioAsignarBien.patchValue({
                idAlmacen: this.almacenesSedePrincipal[0].idSede
              });
            }
            
            this.cdr.detectChanges();
          },
          error: (err) => console.error('Error cargando almacenes:', err)
        });
      } else {
        console.warn('⚠️ No se encontró la sede principal');
        this.almacenesSedePrincipal = [];
      }
    },
    error: (err) => console.error('Error cargando tipos:', err)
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
    console.log('🚦 Estado del formulario:', this.formularioAsignarBien.valid);
    console.log('📋 Valores al intentar enviar:', this.formularioAsignarBien.value);
    if (this.formularioAsignarBien.invalid) {
      this.mensajeService.error('Complete todos los campos requeridos');
      return;
    }

    const asignacion: CreateAsignarBienDto = {
      idBienes: this.formularioAsignarBien.value.idBienes,
      idEmpleado: this.formularioAsignarBien.value.idEmpleado,
      idAlmacen: this.formularioAsignarBien.value.idAlmacen,
      cantidadEntregada: this.formularioAsignarBien.value.cantidadEntregada,
      fechaAsignacion: this.formularioAsignarBien.value.fechaAsignacion,
      fechaDevolucion: this.formularioAsignarBien.value.fechaDevolucion,
    };
    console.log('📦 Datos que se envían al backend:', asignacion);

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
  }
}
