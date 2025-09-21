import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { CategoriaService } from '../../../services/categoriaBien.service';
import { CategoriaBienDto, CreateCategoriaDto } from '../../../Dto/CategoriaBienDto';
import { TipoBienDto } from '../../../Dto/TipoBienDto';
import { TipoBienService } from '../../../services/tipoBien.service';
import { EditarCategoriaModalComponent } from './ModalCategoria/EditarCategoriaModal';
import { MensajeService } from '@/src/app/core/services/eventos.service';
import { RecepcionBienesService } from '../../../services/RecepcionBienes.service';

declare var bootstrap: any;
@Component({
  selector: 'app-categorias',
  standalone: true,
  imports: [CommonModule, FormsModule, EditarCategoriaModalComponent],
  templateUrl: './categorias.html',
  styleUrl: './categorias.css',
})
export class Categorias implements OnInit {
  @ViewChild(EditarCategoriaModalComponent) modalEditar!: EditarCategoriaModalComponent;

  draggedCategoria: CategoriaBienDto | null = null;
  activeTab: string = 'categorias';
  filtro: string = '';
  selectedCategoria: CategoriaBienDto | null = null;
  tiposBien: TipoBienDto[] = [];
  categorias: CategoriaBienDto[] = [];
  categoriaSeleccionada: CategoriaBienDto | null = null;
  dragging = false;


  nuevaCategoriaDto: CreateCategoriaDto = {
    nombre: '',
    descripcion: '',
    Id_tipoBien: 0,
  };

  constructor(
    private categoriaService: CategoriaService,
    private tipoBienService: TipoBienService,
    private cdr: ChangeDetectorRef,
    private _mensajeService: MensajeService,
   

  ) {}

  ngOnInit(): void {
    this.cargarCategorias();
    this.cargarTiposBien();
    this.cdr.detectChanges();
  }

  cargarTiposBien(): void {
    this.tipoBienService.getList().subscribe({
      next: (data: any[]) => {
        this.tiposBien = data.map((tb) => ({
          Id_TipoBien: tb.id_TipoBien,
          Nombre: tb.nombre,
          Descripcion: tb.descripcion,
        }));
        this.cdr.detectChanges();
        console.log(' TiposBien normalizados:', this.tiposBien);
      },
      error: (err) => console.error(' Error al cargar tipos de bien', err),
    });
  }

  // Método para resolver el nombre del tipo de bien
  getNombreTipoBien(idTipoBien: number): string {
    if (!this.tiposBien || this.tiposBien.length === 0) {
      return 'Sin tipo';
    }

    const tipo = this.tiposBien.find((tb) => tb.Id_TipoBien === idTipoBien);

    return tipo ? tipo.Nombre : 'Sin tipo';
  }

  /////editar
  abrirModalEditar(cat: CategoriaBienDto): void {
    this.categoriaSeleccionada = { ...cat };

    setTimeout(() => {
      const modalEl = document.getElementById('modalEditarCategoria');
      if (modalEl) {
        const modal = new bootstrap.Modal(modalEl, { backdrop: false, keyboard: true });
        modal.show();
      }
    }, 0);
  }

  // Categorias.ts (Padre)
  guardarEdicion(cat: CategoriaBienDto) {
    const index = this.categorias.findIndex((c) => c.idCategoria === cat.idCategoria);
    if (index !== -1) {
      // Reemplazamos con un nuevo objeto para que Angular detecte el cambio
      this.categorias[index] = { ...cat };
    }

    // Forzamos Angular a refrescar la vista
    this.cdr.detectChanges();

    // Opcional: mostrar mensaje de éxito
    this._mensajeService.exito('Categoría actualizada con éxito');
  }

  ////////////////

  // 🔎 Filtro dinámico
  get categoriasFiltradas() {
    return this.categorias.filter((c) =>
      c.nombre.toLowerCase().includes(this.filtro.toLowerCase()),
    );
  }

  ///////ncargar categoria

cargarCategorias(): void {
  this.categoriaService.getList().subscribe({
    next: (data: any[]) => {
      this.categorias = data.map((c) => this.normalizarCategoria(c));
      console.log(' Categorías recargadas:', this.categorias);
      this.cdr.detectChanges(); 
    },
    error: (err) => console.error('Error al cargar categorías', err),
  });
}


  private normalizarCategoria(c: any): CategoriaBienDto {
    return {
      idCategoria: c.id_Categoria ?? c.idCategoria,
      nombre: c.nombre,
      descripcion: c.descripcion,
      Id_tipoBien: c.id_TipoBien ?? c.Id_tipoBien,
    };
    
  }

  ///registro de categoria

registrarCategoria(): void {
  if (!this.nuevaCategoriaDto.nombre || this.nuevaCategoriaDto.Id_tipoBien === 0) return;

  this.categoriaService.create(this.nuevaCategoriaDto).subscribe({
    next: () => {
     
      this.cargarCategorias();

      // Reiniciar formulario
      this.nuevaCategoriaDto = { nombre: '', descripcion: '', Id_tipoBien: 0 };

      // Cambiar de pestaña
      this.activeTab = 'categorias';

      // Forzar refresco de vista
      this.cdr.detectChanges();

      this._mensajeService.exito('Categoría registrada con éxito');
    },
    error: (err) => console.error('Error al registrar categoría', err),
  });
}




  getDescripcionTipoBien(idTipoBien: number): string {
    if (!this.tiposBien || this.tiposBien.length === 0) {
      return 'Sin descripción';
    }

    const tipo = this.tiposBien.find((tb) => tb.Id_TipoBien === idTipoBien);
    return tipo ? tipo.Descripcion : 'Sin descripción';
  }

  seleccionarCategoria(cat: CategoriaBienDto) {
    console.log('Categoría seleccionada:', cat);
    this.selectedCategoria = this.selectedCategoria === cat ? null : cat;
  }

  ////eliminar
  eliminarCategoria(cat: CategoriaBienDto) {
    if (!cat.idCategoria) {
      this._mensajeService.error('La categoría no tiene un ID válido');
      return;
    }

    this._mensajeService
      .confirmar(`¿Seguro que deseas eliminar la categoría "${cat.nombre}"?`)
      .then((confirmado) => {
        if (!confirmado) return;

        this.categoriaService.tieneBienesAsociados(cat.idCategoria).subscribe({
          next: (tieneBienes) => {
            if (tieneBienes) {
              this._mensajeService.error(
                `No se puede eliminar la categoría "${cat.nombre}" porque tiene bienes asociados`,
              );
              return;
            }

            this.categoriaService.delete(cat.idCategoria).subscribe({
              next: () => {
                this.categorias = this.categorias.filter((c) => c.idCategoria !== cat.idCategoria);
                this.categoriaSeleccionada = null;
                this._mensajeService.exito(`Categoría eliminada: ${cat.nombre}`);
                this.cdr.detectChanges();
              },
              error: (err) => {
                this._mensajeService.error(
                  `Error al eliminar categoría: ${err.error?.message || err.message}`,
                );
              },
            });
          },
          error: (err) => {
            this._mensajeService.error(
              `Error al verificar bienes asociados: ${err.error?.message || err.message}`,
            );
          },
        });
      });
  }

  ///evento tacho

  onDragStart(cat: CategoriaBienDto, event: DragEvent) {
    console.log('Arrastrando categoría:', cat);
    this.draggedCategoria = cat;
    this.dragging = true;

    // Para mobile: set dataTransfer para que el evento funcione
    if (event.dataTransfer) {
      event.dataTransfer.setData('text', JSON.stringify(cat));
    }
  }

  onDragEnd() {
    this.draggedCategoria = null;
    this.dragging = false;
  }

  onDragOverTrash(event: DragEvent) {
    event.preventDefault();
  }

  onDropTrash(event: DragEvent) {
    event.preventDefault();

    let cat: CategoriaBienDto | null = this.draggedCategoria;

    if (!cat && event.dataTransfer) {
      const data = event.dataTransfer.getData('text');
      if (data) cat = JSON.parse(data);
    }

    if (cat?.idCategoria) {
      this.eliminarCategoria(cat);
    } else {
      this._mensajeService.error('No se puede eliminar: categoría no válida');
    }

    this.draggedCategoria = null;
    this.dragging = false;
  }


  
}
