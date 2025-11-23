import { CommonModule } from "@angular/common";
import { ChangeDetectorRef, Component, ElementRef, inject, OnInit, QueryList, signal, ViewChild, ViewChildren, ViewEncapsulation } from "@angular/core";
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { ServicioMaquinaria } from "../../../services/Maquinaria.service";
import { AlmacenService } from "../../../services/Almacen.service";
import { AlmacenDto } from "../../../Dto/AlmacenDto";
import { environment } from "@/src/environments/environment";
import flatpickr from "flatpickr";
import { MensajeService } from "../../../services/eventos.service";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";
import { take } from "rxjs";
import { Spanish } from "flatpickr/dist/l10n/es";
import { RegistroCombustibleDto } from "../../../Dto/CombustibleDto";
import { CombustibleService } from "../../../services/Combustible.service";

@Component({
  selector: 'app-ModalRegEdiCombustible',
  imports: [CommonModule,ReactiveFormsModule],
  templateUrl: './ModalRegEdiCombustible.html',
  styleUrl: './ModalRegEdiCombustible.css',
  encapsulation: ViewEncapsulation.None,
})
export class ModalRegEdiCombustible implements OnInit {
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  @ViewChild('fechaInput', { static: true }) fechaInput!: ElementRef;
  @ViewChildren('fechaInput') fechaInputs!: QueryList<ElementRef>;
  formularioIntentado = false;
  fpInstance: any;
  almacenes: AlmacenDto[] = [];
  private endpoint: string = environment.apiURL;
  private readonly DEFAULT_IMG = `${this.endpoint}/uploadsBien/ImagenBien/c46cd71a-4ade-43bd-b1c1-6b01fab928a6.png`;

  fpInstances: flatpickr.Instance[] = [];
  FormularioRegEdi: FormGroup;
  fechaActual: Date = new Date();

  id: number | null = null; // ✅ Recibido desde el padre
  esEdicion: boolean = false;
  unidades = [
  { id: 'Litros', nombre: 'Litros(L)' },
  { id: 'Galones', nombre: 'Galones(GAL)' },
  { id: 'Barriles', nombre: 'Barriles(BBL)' },
  { id: 'Metros cúbicos', nombre: 'Metros cúbicos(M3)' },
  { id: 'Kilogramos', nombre: 'Kilogramos(KG)' }
];


  private _servicioAlmacen= inject(AlmacenService);
  private _servicioCombustible = inject(CombustibleService);
  private _mensaje = inject(MensajeService);
  private cdr = inject(ChangeDetectorRef);

   // ⚙️ Variable auxiliar: guarda la ruta actual de la imagen original
  private imagenOriginal: string | null = null;

  constructor(private fb: FormBuilder, public activeModal: NgbActiveModal) {
    this.FormularioRegEdi= this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(100)]],
      marca: ['', [Validators.maxLength(50)]],
      codigo: ['', [Validators.maxLength(50)]],
      descripcion: [{ value: null, disabled: true }],
      imagenBase64: [undefined],
      idAlmacen: [null, Validators.required],
      cantidad: [null,[Validators.required,Validators.pattern(/^[0-9]+$/)]],
      unidad: [null,Validators.required],
      precioUnitario: [null,[ Validators.min(0.01), Validators.pattern(/^\d+(\.\d{1,2})?$/)],],
      observacion: [{ value: null, disabled: true }],
      fecha: [this.formatDDMMYYYY(this.fechaActual), Validators.required],
    });
  }

  ngOnInit(): void {
    if (this.id && this.id > 0) {
      this.esEdicion = true;
      this.cargarCombustible(this.id);
    }
     this.cargarAlmacenes();
  }

  // ✅ Helper reutilizable: evita repetir lógica de validación en el HTML
  campoInvalido(campo: string): boolean {
    const control = this.FormularioRegEdi.get(campo);
    return !!(control && control.invalid && (control.touched || this.formularioIntentado));
  }


  private cargarAlmacenes(): void {
    this._servicioAlmacen
      .getListadoAlmacen()
      .pipe(take(1)) 
      .subscribe((data) => {
        this.almacenes = data;
        this.cdr.detectChanges(); 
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
              this.FormularioRegEdi.patchValue({ fecha: this.formatDDMMYYYY(this.fechaActual)});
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
    const day = this.fechaActual ? this.fechaActual.getDate() : 1;
    const fechaParcial = new Date(fp.currentYear, fp.currentMonth, day);
    this.fechaActual = fechaParcial;
    this.FormularioRegEdi.patchValue({ fecha: this.formatDDMMYYYY(fechaParcial) });
    if (!fp.selectedDates.length) {
      fp.setDate(fechaParcial, false); 
    }

    this.cdr.detectChanges();
  }


  abrirCalendario(index = 0): void {
    if (this.fpInstances[index]) {
      this.fpInstances[index].open();
    }
  }

  private cargarCombustible(id: number): void {
    this._servicioCombustible.getCombustibleById(id).subscribe({
      next: (res) => {
        if (!res) return;

        // 🧠 Convertir fecha ISO a dd/mm/yyyy si existe
        let fechaConvertida = this.formatDDMMYYYY(new Date(res.fecha ?? new Date()));
        // ✅ Guardamos la ruta original para detectar si el usuario la cambia
        this.imagenOriginal = res.imagen ?? null;

        this.FormularioRegEdi.patchValue({
          nombre: res.nombre,
          marca: res.marca,
          codigo: res.codigo,
          descripcion: res.descripcion,
          imagenBase64:this.getImagenUrl(res.imagen),//verificar
          idAlmacen: res.idAlmacen,
          cantidad: res.cantidad,
          unidad: res.unidad,
          precioUnitario: res.precioUnitario ?? 0,
          observacion: res.observacion,
          fecha: fechaConvertida,
        });

        // 🔹 Sincronizamos los switches con los valores cargados
        const descControl = this.FormularioRegEdi.get('descripcion');
        const obsControl = this.FormularioRegEdi.get('observacion');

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
      error: () => this._mensaje.error('Error al cargar datos del combustible'),
    });
  }

  registrarBien() {
      this.formularioIntentado = true;
  if (this.FormularioRegEdi.invalid) {
    this.FormularioRegEdi.markAllAsTouched();
    this.cdr.detectChanges();
    return; // evita envío si hay errores
  }


    const fechaStr = this.FormularioRegEdi.value.fecha;
    const [dd, mm, yyyy] = fechaStr.split('/').map(Number);
    const fechaObj = new Date(yyyy, mm - 1, dd).toISOString();

    const imagenActual = this.FormularioRegEdi.value.imagenBase64;
    const esNuevaImagen = imagenActual && imagenActual.startsWith('data:image'); // detecta base64
    const eliminoImagen = imagenActual === null; // detecta si la quitó

    const request: RegistroCombustibleDto = {
      nombre: this.FormularioRegEdi.value.nombre,
      marca: this.FormularioRegEdi.value.marca || null,
      codigo: this.FormularioRegEdi.value.codigo || null,
      descripcion: this.FormularioRegEdi.value.descripcion || null,
      imagen:null,
      idAlmacen: this.FormularioRegEdi.value.idAlmacen,
      cantidad:this.FormularioRegEdi.value.cantidad,
      unidad:this.FormularioRegEdi.value.unidad,
      precioUnitario: this.FormularioRegEdi.value.precioUnitario,
      observacion: this.FormularioRegEdi.value.observacion || null,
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
      this._servicioCombustible.updateCombustible(this.id, request).subscribe({
        next: () => this.activeModal.close('guardar'),
        error: (err) => console.error('Error al actualizar Combustible:', err),
      });
    } else {
          // 📌 NUEVO REGISTRO
    request.imagen = esNuevaImagen ? imagenActual : null;
      // ✅ Registrar nuevo
      this._servicioCombustible.createBienCombustible(request).subscribe({
        next: () => this.activeModal.close('guardar'),
        error: (err) => console.error('Error al registrar bien:', err),
      });
    }
  }


toggleCampo(event: Event, controlName: string) {
  const checked = (event.target as HTMLInputElement).checked;
  const control = this.FormularioRegEdi.get(controlName);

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
        this.FormularioRegEdi.patchValue({ imagenBase64: reader.result as string });
        // this.FormularioRegEdi.get('imagenBase64')?.markAsDirty();
        // this.FormularioRegEdi.markAsDirty();
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    }
  }

  limpiarImagen(): void {
    this.FormularioRegEdi.patchValue({ imagenBase64: null });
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