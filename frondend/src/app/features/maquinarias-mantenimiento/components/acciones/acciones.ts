import { CommonModule } from "@angular/common";
import { Component, inject } from "@angular/core";
import { FormGroup, ReactiveFormsModule } from "@angular/forms";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";
import { MaquinaDto } from "../../Dto/MaquinaDto";

@Component({
  selector: 'app-Modaleditar',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './ModalAsignacionComb.html'
})
export class ModalAsignacionCombustible {


 public activeModal = inject(NgbActiveModal);
   formularioEditar!: FormGroup;
   archivoSeleccionado: File | null = null;


  // private registroBienService = inject(RegistrarComsumoComb);


  // Cierra el modal sin guardar
  cerrar() {
    this.activeModal.dismiss();
  }
    // Envía cambios al backend
    guardar() {
      // if (this.formularioEditar.invalid) return;
  
      // const actualizado: MaquinaDto= {
      //   ...this.bien,
      //   ...this.formularioEditar.value,
      //   imagen: this.archivoSeleccionado ? this.archivoSeleccionado.name : this.bien?.imagen || null,
      // };
  
      // this.registroBienService.update(this.bien.idBienes!, actualizado).subscribe({
      //   next: () => this.activeModal.close('ok'),
      //   error: (err) => console.error('Error al actualizar:', err),
      // });
    }

}
