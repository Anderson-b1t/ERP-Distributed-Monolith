import { CommonModule } from "@angular/common";
import { Component, inject, Input } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";
import { HistorialBienDto } from "../../../Dto/HistorialBienDto";
import { HistorialBienService } from "../../../services/historialBien.service";

@Component({
  selector: 'app-detalle-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './detalleModal.html',
})
export class DetalleModal {
  @Input() historialSeleccionado!: HistorialBienDto | null;

  // 'anterior' | 'nuevo' | 'ambos' — lo setea el padre
  @Input() modoMostrar: 'anterior' | 'nuevo' | 'ambos' = 'ambos';
  @Input() tipoDetalle!: 'anterior' | 'nuevo';

  private service = inject(HistorialBienService);

  // caches
  private _parsedAnterior: Record<string,string> | null = null;
  private _parsedNuevo: Record<string,string> | null = null;
  private _diferencias: { anterior: Record<string,string>, nuevo: Record<string,string> } | null = null;

  constructor(public activeModal: NgbActiveModal) {}

  // parse genérico
  parseDetalle(valor?: string): Record<string, string> {
    const resultado: Record<string, string> = {};
    if (!valor) return resultado;

    valor.split(';').forEach(parte => {
      const index = parte.indexOf(':');
      if (index > -1) {
        const clave = parte.slice(0, index).trim();
        const valorCampo = parte.slice(index + 1).trim();
        if (clave) resultado[clave] = valorCampo;
      }
    });

    return resultado;
  }

  // parse cacheado
  private get parsedAnterior(): Record<string,string> {
    if (this._parsedAnterior) return this._parsedAnterior;
    this._parsedAnterior = this.parseDetalle(this.historialSeleccionado?.valorAnterior);
    return this._parsedAnterior;
  }

  private get parsedNuevo(): Record<string,string> {
    if (this._parsedNuevo) return this._parsedNuevo;
    this._parsedNuevo = this.parseDetalle(this.historialSeleccionado?.valorNuevo);
    return this._parsedNuevo;
  }

  getKeys(obj: Record<string, any>): string[] {
  return Object.keys(obj || {});
}


  // diferencias cacheadas (solo campos distintos)
  private computeDiferenciasIfNeeded() {
    if (this._diferencias) return;
    const anterior = this.parsedAnterior;
    const nuevo = this.parsedNuevo;

    const difAn: Record<string,string> = {};
    const difNu: Record<string,string> = {};

    Object.keys({ ...anterior, ...nuevo }).forEach(key => {
      const valA = anterior[key];
      const valN = nuevo[key];
      // considera distinto si diferente o uno undefined y otro definido
      if (valA !== valN) {
        if (valA !== undefined) difAn[key] = valA;
        if (valN !== undefined) difNu[key] = valN;
      }
    });

    this._diferencias = { anterior: difAn, nuevo: difNu };
  }

  // getters públicos que la plantilla usará (ya cacheados)
  get diferencias(): { anterior: Record<string,string>, nuevo: Record<string,string> } {
    this.computeDiferenciasIfNeeded();
    return this._diferencias!;
  }

  getDetalleAnteriorMostrable(): Record<string,string> {
    // Si el padre pidió mostrar "anterior", mostramos la parte correspondiente:
    if (this.modoMostrar === 'anterior') {
      // si es UPDATE, probablemente quieras solo las diferencias (lo decidimos así)
      if (this.historialSeleccionado?.operacion === 'UPDATE') {
        return this.diferencias.anterior;
      }
      // para DELETE u otros, mostramos todo lo anterior
      return this.parsedAnterior;
    }

    // si el padre pidió 'nuevo' pero queremos mostrar anterior (no aplicaría normalmente), devolvemos vacío
    if (this.modoMostrar === 'nuevo') return {};

    // modo 'ambos' -> para UPDATE mostrar diferencias, para DELETE mostrar todo anterior
    if (this.modoMostrar === 'ambos') {
      return (this.historialSeleccionado?.operacion === 'UPDATE') ? this.diferencias.anterior : this.parsedAnterior;
    }

    return {};
  }

  getDetalleNuevoMostrable(): Record<string,string> {
    if (this.modoMostrar === 'nuevo') {
      if (this.historialSeleccionado?.operacion === 'UPDATE') {
        return this.diferencias.nuevo;
      }
      // para INSERT muesta todo nuevo
      return this.parsedNuevo;
    }

    if (this.modoMostrar === 'anterior') return {};

    if (this.modoMostrar === 'ambos') {
      return (this.historialSeleccionado?.operacion === 'UPDATE') ? this.diferencias.nuevo : this.parsedNuevo;
    }

    return {};
  }

  // helper imagen
  getImagenUrl(ruta?: string | null): string | null {
    if (!ruta) return null;
    const partes = ruta.split('/');
    const nombreArchivo = partes[partes.length - 1];
    return this.service.getImagenCompleta(nombreArchivo);
  }
}
