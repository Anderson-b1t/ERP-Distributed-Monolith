import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  OnInit,
  QueryList,
  ViewChild,
  ViewChildren,
  ViewEncapsulation,
} from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MensajeService } from '../../../services/eventos.service';
import { ServicioMaquinaria } from '../../../services/Maquinaria.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Spanish } from 'flatpickr/dist/l10n/es';
import flatpickr from 'flatpickr';
import { RegistroMaquinariaDto } from '../../../Dto/MaquinariaDto';
import { environment } from '@/src/environments/environment';
import { AlmacenDto } from '../../../Dto/AlmacenDto';
import { AlmacenService } from '../../../services/Almacen.service';
import { take } from 'rxjs';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-ModalRegEdiMaquinaria',
  imports: [CommonModule,ReactiveFormsModule],
  templateUrl: './ModalRegEdiMaquinaria.html',
  styleUrl: './ModalRegEdiMaquinaria.css',
  encapsulation: ViewEncapsulation.None,
})
export class ModalRegEdiMaquinaria implements OnInit {
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  @ViewChild('fechaInput', { static: true }) fechaInput!: ElementRef;
  @ViewChildren('fechaInput') fechaInputs!: QueryList<ElementRef>;
  formularioIntentado = false;
  fpInstance: any;
  almacenes: AlmacenDto[] = [];
  private endpoint: string = environment.apiURL;
  private readonly DEFAULT_IMG = `${this.endpoint}/uploadsBien/ImagenBien/c46cd71a-4ade-43bd-b1c1-6b01fab928a6.png`;

  fpInstances: flatpickr.Instance[] = [];
  formularioRegistroMaq: FormGroup;
  fechaActual: Date = new Date();

  id: number | null = null; // ✅ Recibido desde el padre
  esEdicion: boolean = false;

  private _servicioAlmacen= inject(AlmacenService);
  private _servicio = inject(ServicioMaquinaria);
  private _mensaje = inject(MensajeService);
  private cdr = inject(ChangeDetectorRef);

   // ⚙️ Variable auxiliar: guarda la ruta actual de la imagen original
  private imagenOriginal: string | null = null;

  constructor(private fb: FormBuilder, public activeModal: NgbActiveModal) {
    this.formularioRegistroMaq = this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(100)]],
      marca: ['', [Validators.maxLength(50)]],
      codigo: ['', [Validators.maxLength(50)]],
      descripcion: [{ value: null, disabled: true }],
      imagenBase64: [undefined],
      idAlmacen: [null, Validators.required],
      precioUnitario: [null,[ Validators.min(0.01), Validators.pattern(/^\d+(\.\d{1,2})?$/)],],
      observacion: [{ value: null, disabled: true }],
      fecha: [this.formatDDMMYYYY(this.fechaActual), Validators.required],
    });
  }

  ngOnInit(): void {
    if (this.id && this.id > 0) {
      this.esEdicion = true;
      this.cargarMaquinaria(this.id);
    }
     this.cargarAlmacenes();
  }

// ✅ Helper reutilizable: evita repetir lógica de validación en el HTML
campoInvalido(campo: string): boolean {
  const control = this.formularioRegistroMaq.get(campo);
  return !!(control && control.invalid && (control.touched || this.formularioIntentado));
}


   private cargarAlmacenes(): void {
    this._servicioAlmacen
      .getListadoAlmacen()
      .pipe(take(1)) // toma solo la primera respuesta y se cierra el stream
      .subscribe((data) => {
        this.almacenes = data;
        this.cdr.detectChanges(); // fuerza actualización del select
      });
  }

    ngAfterViewInit(): void {
      this.fechaInputs.forEach((input, index) => {
        const fp = flatpickr(input.nativeElement, {
          allowInput: true,
          static: true,
          dateFormat: 'd/m/Y', 
          locale: Spanish,
          defaultDate: this.fechaActual,
          onChange: (selectedDates: Date[]) => {
            if (selectedDates.length > 0) {
              this.fechaActual = selectedDates[0];
              this.formularioRegistroMaq.patchValue({ fecha: this.formatDDMMYYYY(this.fechaActual)});
              this.cdr.detectChanges();
            }
          },
          onMonthChange: () => this.actualizarInputParcial(fp),
          onYearChange: () => this.actualizarInputParcial(fp),
        });
  
        this.fpInstances[index] = fp;
      });
    }

    private actualizarInputParcial(fp: any): void {
    // Tomamos el día actual, si no hay fecha usamos 1
    const day = this.fechaActual ? this.fechaActual.getDate() : 1;

    // Creamos nueva fecha con mes/año seleccionados y día actual
    const fechaParcial = new Date(fp.currentYear, fp.currentMonth, day);

    // Actualizamos this.fechaActual
    this.fechaActual = fechaParcial;

    // Actualizamos el formulario en dd/mm/yyyy
    this.formularioRegistroMaq.patchValue({ fecha: this.formatDDMMYYYY(fechaParcial) });

    // Opcional: actualizar visualmente Flatpickr sin triggerChange infinito
    if (!fp.selectedDates.length) {
      fp.setDate(fechaParcial, false); // false = no dispara onChange de nuevo
    }

    this.cdr.detectChanges();
  }


    abrirCalendario(index = 0): void {
    if (this.fpInstances[index]) {
      this.fpInstances[index].open();
    }
  }

  private cargarMaquinaria(id: number): void {
    this._servicio.getMaquinariaById(id).subscribe({
      next: (res) => {
        if (!res) return;

        // 🧠 Convertir fecha ISO a dd/mm/yyyy si existe
        let fechaConvertida = this.formatDDMMYYYY(new Date(res.fecha ?? new Date()));
        // ✅ Guardamos la ruta original para detectar si el usuario la cambia
        this.imagenOriginal = res.imagen ?? null;

        this.formularioRegistroMaq.patchValue({
          nombre: res.nombre,
          marca: res.marca,
          codigo: res.codigo,
          descripcion: res.descripcion,
          imagenBase64:this.getImagenUrl(res.imagen),//verificar
          idAlmacen: res.idAlmacen,
          precioUnitario: res.precioUnitario ?? 0,
          observacion: res.observacion,
          fecha: fechaConvertida,
        });

        // 🔹 Sincronizamos los switches con los valores cargados
        const descControl = this.formularioRegistroMaq.get('descripcion');
        const obsControl = this.formularioRegistroMaq.get('observacion');

        const descCheckbox = document.getElementById('activarDescripcion') as HTMLInputElement;
        const obsCheckbox = document.getElementById('activarObservacion') as HTMLInputElement;

          if (res.descripcion) {
            descControl?.enable({ emitEvent: false });
            if (descCheckbox) descCheckbox.checked = true;
          } else {
            descControl?.disable({ emitEvent: false });
            if (descCheckbox) descCheckbox.checked = false;
          }

          if (res.observacion) {
            obsControl?.enable({ emitEvent: false });
            if (obsCheckbox) obsCheckbox.checked = true;
          } else {
            obsControl?.disable({ emitEvent: false });
            if (obsCheckbox) obsCheckbox.checked = false;
          }

        this.cdr.detectChanges();
      },
      error: () => this._mensaje.error('Error al cargar datos de la maquinaria'),
    });
  }

  registrarBien() {
      this.formularioIntentado = true;
  if (this.formularioRegistroMaq.invalid) {
    this.formularioRegistroMaq.markAllAsTouched();
    this.cdr.detectChanges();
    return; // evita envío si hay errores
  }


    const fechaStr = this.formularioRegistroMaq.value.fecha;
    const [dd, mm, yyyy] = fechaStr.split('/').map(Number);
    const fechaObj = new Date(yyyy, mm - 1, dd).toISOString();

    const imagenActual = this.formularioRegistroMaq.value.imagenBase64;
    const esNuevaImagen = imagenActual && imagenActual.startsWith('data:image'); // detecta base64
    const eliminoImagen = imagenActual === null; // detecta si la quitó

    const request: RegistroMaquinariaDto = {
      nombre: this.formularioRegistroMaq.value.nombre,
      marca: this.formularioRegistroMaq.value.marca || null,
      codigo: this.formularioRegistroMaq.value.codigo || null,
      descripcion: this.formularioRegistroMaq.value.descripcion || null,
      imagen:null,
      idAlmacen: this.formularioRegistroMaq.value.idAlmacen,
      precioUnitario: this.formularioRegistroMaq.value.precioUnitario,
      observacion: this.formularioRegistroMaq.value.observacion || null,
      fecha: fechaObj,
    };

    if (this.esEdicion && this.id) {
    // 📌 CASOS DE ACTUALIZACIÓN
    if (eliminoImagen) {
      request.imagen = null; // eliminar
    } else if (esNuevaImagen) {
      request.imagen = imagenActual; // base64
    } else {
      request.imagen = this.imagenOriginal; // mantener ruta existente
    }
      // ✅ Actualizar
      this._servicio.updateMaquinaria(this.id, request).subscribe({
        next: () => this.activeModal.close('guardar'),
        error: (err) => console.error('Error al actualizar maquinaria:', err),
      });
    } else {
          // 📌 NUEVO REGISTRO
    request.imagen = esNuevaImagen ? imagenActual : null;
      // ✅ Registrar nuevo
      this._servicio.createBienMaquina(request).subscribe({
        next: () => this.activeModal.close('guardar'),
        error: (err) => console.error('Error al registrar bien:', err),
      });
    }
  }

  // toggleDescripcion(event: Event) {
  //   const checked = (event.target as HTMLInputElement).checked;
  //   const control = this.formularioRegistroMaq.get('descripcion');
  //   if (checked) {
  //     control?.enable();
  //     if (!control?.value) control?.setValue('');
  //   } else {
  //     control?.setValue(null);
  //     control?.disable();
  //   }
  // }
toggleCampo(event: Event, controlName: string) {
  const checked = (event.target as HTMLInputElement).checked;
  const control = this.formularioRegistroMaq.get(controlName);

  if (!control) return;

  if (checked) {
    control.enable({ emitEvent: false });
  } else {
    control.disable({ emitEvent: false });
    // 🚫 No borramos el valor, solo lo deshabilitamos.
  }
}



  //revisar
  onFileSelected(event: any): void {
    const file = event.target.files[0];
    //verificar
    if (!file) return;
    //
    if (file) {
      if (!file.type.startsWith('image/')) {
        this._mensaje.error('Solo se permiten archivos de imagen');
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        this.formularioRegistroMaq.patchValue({ imagenBase64: reader.result as string });
        // this.formularioRegistroMaq.get('imagenBase64')?.markAsDirty();
        // this.formularioRegistroMaq.markAsDirty();
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    }
  }

  limpiarImagen(): void {
    this.formularioRegistroMaq.patchValue({ imagenBase64: null });
    this.imagenOriginal = null;
    if (this.fileInput) this.fileInput.nativeElement.value = '';
    this.cdr.detectChanges();
  }


  private formatDDMMYYYY(fecha: Date): string {
    const dd = String(fecha.getDate()).padStart(2, '0');
    const mm = String(fecha.getMonth() + 1).padStart(2, '0');
    const yyyy = fecha.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }

getImagenUrl(path: string | null | undefined): string {
  if (!path || path.trim() === '') {
    return this.DEFAULT_IMG;
  }
  // Si ya empieza con http o https, la devolvemos tal cual
  if (path.startsWith('http')) {
    return path;
  }
  // Si no, asumimos que es ruta relativa del backend
  return `https://localhost:7264${path}`;
}
}
