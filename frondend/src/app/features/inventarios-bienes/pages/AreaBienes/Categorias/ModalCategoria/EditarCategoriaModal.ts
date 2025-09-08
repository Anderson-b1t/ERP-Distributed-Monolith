// editar-categoria-modal.component.ts
import {
  Component,
  Input,
  Output,
  EventEmitter,
  inject,
  Inject,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoriaBienDto } from '../../../../Dto/CategoriaBienDto';
import { TipoBienDto } from '../../../../Dto/TipoBienDto';
import { TipoBienService } from '../../../../services/tipoBien.service';

declare var bootstrap: any;

@Component({
  selector: 'app-editar-categoria-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './EditarCategoriaModal.html',
})
export class EditarCategoriaModalComponent {
  @Input() categoriaSeleccionada: CategoriaBienDto | null = null;

  @Input() tiposBien: TipoBienDto[] = [];
  @Output() guardar = new EventEmitter<CategoriaBienDto>();

  ListaTipoBien: { id_tipo_bien: number; Nombre: string }[] = [];
  private _TipoBienService = inject(TipoBienService);
  private modal!: any;

  private cdr = inject(ChangeDetectorRef);

  ngOnInit() {
    this.CargarTipoBien();
  }

  abrir(): void {
    const modalEl = document.getElementById('modalEditarCategoria');
    if (modalEl) {
      this.modal = new bootstrap.Modal(modalEl, {
        backdrop: false,
        keyboard: true,
      });
      this.modal.show();
    }
  }

  cerrar(): void {
    if (this.modal) this.modal.hide();
  }

  guardarEdicion(): void {
    if (!this.categoriaSeleccionada) return;

    // Emitimos la categoría al padre
    this.guardar.emit(this.categoriaSeleccionada);

    
    this.cerrar();
  }

  ///cargar tipo
  CargarTipoBien() {
    this._TipoBienService.getList().subscribe({
      next: (data) => {
        this.ListaTipoBien = data.map((tb: any) => ({
          id_tipo_bien: Number(tb.id_TipoBien ?? tb.id_tipoBien),
          Nombre: tb.Nombre ?? tb.nombre, // <- tolera mayúsculas/minúsculas
        }));
        this.cdr.detectChanges(); // Forzar refresco
        console.log('Lista cargada:', this.ListaTipoBien);
      },
      error: (err) => console.error('Error al cargar tipos:', err),
    });
  }
}
