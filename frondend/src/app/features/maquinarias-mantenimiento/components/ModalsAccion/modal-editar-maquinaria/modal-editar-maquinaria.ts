import { ChangeDetectorRef, Component, ElementRef, inject, OnInit, QueryList, ViewChild, ViewChildren, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MensajeService } from '../../../services/eventos.service';
import { ServicioMaquinaria } from '../../../services/Maquinaria.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Spanish } from 'flatpickr/dist/l10n/es';
import flatpickr from 'flatpickr';
import { RegistroMaquinariaDto } from '../../../Dto/MaquinariaDto';
import { environment } from '@/src/environments/environment';



@Component({
  selector: 'app-modal-editar-maquinaria',
  imports: [ReactiveFormsModule],
  templateUrl: './modal-editar-maquinaria.html',
  styleUrl: './modal-editar-maquinaria.css',
  encapsulation: ViewEncapsulation.None,
})
export class ModalEditarMaquina implements OnInit{
  @ViewChild('fileInput') fileInput!: any;
  @ViewChild('fechaInput', { static: true }) fechaInput!: ElementRef;
  @ViewChildren('fechaInput') fechaInputs!: QueryList<ElementRef>;

  fpInstance: any;

  private endpoint: string = environment.apiURL;
  private readonly DEFAULT_IMG = `${this.endpoint}/uploadsBien/ImagenBien/c46cd71a-4ade-43bd-b1c1-6b01fab928a6.png`;

  fpInstances: flatpickr.Instance[] = [];
  formularioRegistroMaq: FormGroup;
  fechaActual: Date = new Date();

  private _recepcionBienService = inject(ServicioMaquinaria);
  private _mensaje = inject(MensajeService);

constructor(private fb: FormBuilder,
  public activeModal: NgbActiveModal,
  private cdr: ChangeDetectorRef,
  ){
      this.formularioRegistroMaq = this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(100)]],
      marca: ['', [Validators.maxLength(50)]],
      codigo: ['', [Validators.maxLength(50)]],
      descripcion: [{ value: null, disabled: true }],
      imagenBase64: [null], // ✅ aquí guardamos la imagen seleccionada
      idAlmacen: [1, Validators.required],
      precioUnitario: [0,[Validators.required,Validators.min(0.01),Validators.pattern(/^\d+(\.\d{1,2})?$/)]],
      observacion: [{ value: null, disabled: true }],//falta implementar
      fecha: [this.formatDDMMYYYY(this.fechaActual), Validators.required]
      
    });


}
  ngOnInit(): void {
    
  }


  ////////configuracion fecha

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



  /** Convierte Date a dd/mm/yyyy */
  private formatDDMMYYYY(fecha: Date): string {
    const dd = String(fecha.getDate()).padStart(2, '0');
    const mm = String(fecha.getMonth() + 1).padStart(2, '0');
    const yyyy = fecha.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }

  abrirCalendario(index = 0): void {
    if (this.fpInstances[index]) {
      this.fpInstances[index].open();
    }
  }



    // --------------------- REGISTRO ---------------------
    registrarBien() {


    const fechaStr = this.formularioRegistroMaq.value.fecha;
    const [dd, mm, yyyy] = fechaStr.split('/').map(Number);
    const fechaObj = new Date(yyyy, mm - 1, dd).toISOString();
    //const fechaUTC = new Date(Date.UTC(yyyy, mm - 1, dd)).toISOString();//como utc
    //const fechaLocal = new Date(yyyy, mm - 1, dd); // hora local 00:00



      const request: RegistroMaquinariaDto = {
        nombre: this.formularioRegistroMaq.value.nombre,
        marca: this.formularioRegistroMaq.value.marca || null,
        codigo: this.formularioRegistroMaq.value.codigo || null,
        descripcion: this.formularioRegistroMaq.value.descripcion || null,
        imagen: this.formularioRegistroMaq.value.imagenBase64 ?? null, // ✅ importante
        idAlmacen: this.formularioRegistroMaq.value.idAlmacen ?? 1,//se deberia modificar
        precioUnitario: this.formularioRegistroMaq.value.precioUnitario,
        observacion:this.formularioRegistroMaq.value.descripcion || null,
        fecha: fechaObj
      };
  
      console.log(' Datos enviados al backend:', request);
  
      this._recepcionBienService.createBienMaquina(request).subscribe({
        next: () => {
          this.formularioRegistroMaq.reset({
            //resetear
          idAlmacen: 1,
          
          });

  
          if (this.fileInput) this.fileInput.nativeElement.value = '';
          this.activeModal.close('guardar');
        },
        error: (err) => console.error('Error al registrar bien:', err),
      });
    }

    //habilitar descripcion
    toggleDescripcion(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    const descripcionControl = this.formularioRegistroMaq.get('descripcion');

    if (checked) {
      descripcionControl?.enable();
      if (!descripcionControl?.value) descripcionControl?.setValue('');
    } else {
      descripcionControl?.setValue(null);
      descripcionControl?.disable();
    }
  }

    // --------------------- IMAGEN ---------------------
  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        this._mensaje.error('Solo se permiten archivos de imagen');
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        this.formularioRegistroMaq.patchValue({ imagenBase64: reader.result as string });
        this.formularioRegistroMaq.get('imagenBase64')?.markAsDirty();
        this.formularioRegistroMaq.markAsDirty();
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    }
  }

  // ✅ Método para limpiar imagen
  limpiarImagen(): void {
    this.formularioRegistroMaq.patchValue({ imagenBase64: null });
    if (this.fileInput) this.fileInput.nativeElement.value = '';
    this.cdr.detectChanges();
  }

  getImagenUrl(path: string | null | undefined): string {
  return (!path || path.trim() === '') ? this.DEFAULT_IMG : `https://localhost:7264${path}`;
}

}
