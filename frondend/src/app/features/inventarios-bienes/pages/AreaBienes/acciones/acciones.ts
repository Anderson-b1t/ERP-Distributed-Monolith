import { Component, ElementRef, Input, ViewChild, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';
import { RegistrarBienDto } from 'src/app/features/inventarios-bienes/Dto/RegistroBienDto';
import { RegistroBienService } from 'src/app/features/inventarios-bienes/services/registroBIen.service';
import { RecepcionBinesDto, UpdateRecepcionBinesDto } from '../../../Dto/RecepcionBinesDto';
import { RecepcionBienesService } from '../../../services/RecepcionBienes.service';
import { CategoriaService } from '../../../services/categoriaBien.service';
import { ChangeDetectorRef } from '@angular/core';
import { MensajeService } from 'src/app/features/inventarios-bienes/services/eventos.service';
import flatpickr from 'flatpickr';
import { Spanish } from 'flatpickr/dist/l10n/es.js';
@Component({
  selector: 'app-Modaleditar',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './Modaleditar.html',
})
export class ModalEditar {
  @Input() bien!: RecepcionBinesDto; // recibe el bien a editar
  @ViewChild('fileInput') fileInput!: any;
  @ViewChild('fechaInput', { static: true }) fechaInput!: ElementRef;

  formularioEditar!: FormGroup;
  archivoSeleccionado: File | null = null;
  listaCategorias: any[] = []; // se llena desde el servicio

  private fb = inject(FormBuilder);
  private _RecepcionBiensrvice = inject(RecepcionBienesService);
  private _categoriasservice = inject(CategoriaService);
  public activeModal = inject(NgbActiveModal);
  private cdr = inject(ChangeDetectorRef);
  private _mensajeService = inject(MensajeService);
  fpInstance: any;

  ngOnInit() {
    let imagenBase64: string | null = null;

    if (this.bien?.imagen) {
      // Si ya viene con prefijo data:image
      if (this.bien.imagen.startsWith('data:image')) {
        imagenBase64 = this.bien.imagen;
      } else {
        // Si viene solo Base64 puro
        imagenBase64 = 'data:image/png;base64,' + this.bien.imagen;
      }
    }
    this.formularioEditar = this.fb.group({
      nombre: [this.bien?.nombre || ''],
      marca: [this.bien?.marca || ''],
      codigo: [this.bien?.codigo || ''],
      cantidadTotal: [this.bien?.cantidadTotal || 0],
      unidad: [this.bien?.unidad || ''],
      fecha: [this.toYMD(this.bien?.fecha) || ''],
      tipoMovimiento: [this.bien?.tipoMovimiento || ''],
      idCategoria: [this.bien?.idCategoria || null],
      descripcion: [{ value: this.bien?.descripcion || '', disabled: !this.bien?.descripcion }],
      imagenBase64: [imagenBase64],
      idAlmacen: [this.bien?.idAlmacen || 1],
    });

    this.cargarCategorias();

    setTimeout(() => {
      this.formularioEditar.markAsPristine();
      this.formularioEditar.markAsUntouched();
    });
  }

   ngAfterViewInit(): void {
      this.fpInstance = flatpickr(this.fechaInput.nativeElement, {
        allowInput: true,
        static: true,
        dateFormat: 'd/m/Y',
        locale: Spanish,
      });
    }
  
    abrirCalendario(): void {
      this.fpInstance.open();
    }

  cargarCategorias(): void {
    this._categoriasservice.getList().subscribe({
      next: (res) => {
        this.listaCategorias = res;

        // Asignar directamente el idCategoria del bien
        if (this.bien.idCategoria) {
          this.formularioEditar.patchValue({ idCategoria: this.bien.idCategoria });
        } else if (this.bien.categoriaNombre) {
          // Buscar por nombre si no hay id
          const cat = this.listaCategorias.find(
            (c) => c.nombre.trim().toLowerCase() === this.bien.categoriaNombre.trim().toLowerCase(),
          );
          if (cat) this.formularioEditar.patchValue({ idCategoria: cat.id_Categoria });
        }
      },
      error: (err) => console.error('Error al cargar categorías', err),
    });
  }

  toYMD(fechaStr: string | null): string {
    if (!fechaStr) return '';
    const d = new Date(fechaStr);
    return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}`;
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.formularioEditar.patchValue({
          imagenBase64: reader.result as string,
        });
        this.formularioEditar.get('imagenBase64')?.markAsDirty();
        this.formularioEditar.markAsDirty(); // <- activa botón guardar
        this.cdr.detectChanges(); // <- fuerza actualización de la vista
      };
      reader.readAsDataURL(file);
    }
  }

  toggleDescripcion(event: any): void {
    const checked = event.target.checked;
    if (checked) {
      this.formularioEditar.get('descripcion')?.enable();
    } else {
      this.formularioEditar.get('descripcion')?.disable();
    }
  }
  onCategoriaChange(event: any): void {
    const id = +event.target.value;
    this.formularioEditar.patchValue({ idCategoria: id });
  }

  // Cierra el modal sin guardar
  cerrar() {
    this.activeModal.dismiss();
  }

  // Captura archivo de imagen
  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.archivoSeleccionado = file;
    }
  }

  // Envía cambios al backend
  // Envía cambios al backend
 guardar(): void {
  if (this.formularioEditar.invalid) return;

  const dto: UpdateRecepcionBinesDto = this.formularioEditar.getRawValue();

  // Si hay un archivo seleccionado, primero subimos la foto
  if (this.archivoSeleccionado) {
    this._RecepcionBiensrvice
      .uploadFoto(this.bien.id_Bienes, this.archivoSeleccionado)
      .subscribe({
        next: (urlImagen) => {
          // Actualizamos la propiedad imagen del DTO con la URL retornada
          dto.imagen = urlImagen;

          // Ahora sí actualizamos el bien
          this.actualizarBien(dto);
        },
        error: (err) => {
          console.error('Error al subir la foto', err);
          this._mensajeService.error('Error al subir la foto ❌');
        },
      });
  } else {
    // No hay imagen nueva, solo actualizamos los demás datos
    this.actualizarBien(dto);
  }
}

private actualizarBien(dto: UpdateRecepcionBinesDto) {
  const query = {
    idCategoria: dto.idCategoria ?? 0,
    idAlmacen: dto.idAlmacen,
  };

  this._RecepcionBiensrvice.update(this.bien.id_Bienes, dto, query).subscribe({
    next: (actualizado) => {
      const lista = this._RecepcionBiensrvice._registros
        .getValue()
        .map((b) => (b.id_Bienes === this.bien.id_Bienes ? actualizado : b));
      this._RecepcionBiensrvice._registros.next(lista);

      this._mensajeService.exito('Bien actualizado correctamente ✅');
      this._RecepcionBiensrvice.getStockBajo();
      this.activeModal.close('guardado');
    },
    error: (err) => {
      console.error('Error al actualizar bien', err);
      this._mensajeService.error('Error al actualizar ❌');
    },
  });
}


}




@Component({
  selector: 'app-ModalEliminar',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './ModalEliminar.html',
})
export class ModalEliminar {
@Input() bien!: RegistrarBienDto | any;  ///tiene que ir ani cuando viene de un componente padre 
  cargando: boolean = false;
  private _mensajeService = inject(MensajeService);
  private _RecepcionBiensrvice = inject(RecepcionBienesService);
  public activeModal = inject(NgbActiveModal);
  private cdr = inject(ChangeDetectorRef);

ngOnInit() {
  if (this.bien) {
    console.log('Bien recibido en el modal:', this.bien);
    
    // Verifica si bien es un objeto (no un array)
    if (Array.isArray(this.bien)) {
      console.log('Bien es un array, accediendo al primer elemento:', this.bien[0].id_Bienes);
    } else {
      console.log('Bien es un objeto:', this.bien.id_Bienes);
    }
  } else {
    console.log('El bien es undefined');
  }
}

eliminar() {
  // Verificar que el id_Bienes esté presente
  console.log('bien.id_Bienes:', this.bien?.id_Bienes); // Cambié a id_Bienes para que coincida con la propiedad correcta
  if (!this.bien?.id_Bienes) {
    console.error('No se encontró id_Bienes');
    return; // Si no tiene id_Bienes, no sigue con la eliminación
  }

  console.log("ID del bien a eliminar:", this.bien.id_Bienes);
  this.cargando = true;
  this._RecepcionBiensrvice.delete(this.bien.id_Bienes).subscribe({
    next: () => {
      this.cargando = false;
      this._mensajeService.exito('Bien eliminado correctamente 🗑️');
      this.activeModal.close('eliminado');
    },
    error: (err) => {
      this.cargando = false;
      console.error('Error al eliminar bien', err);
      this._mensajeService.error('No se pudo eliminar ❌');
    },
  });
}

  cancelar() {
    this.activeModal.dismiss('cancelado');
  }
}
