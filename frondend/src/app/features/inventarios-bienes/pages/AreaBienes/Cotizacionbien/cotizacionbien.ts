import { ChangeDetectorRef, Component } from '@angular/core';
import { StockHistorialService } from '../../../services/StockHistorial.service';
import { StockHistorialDto } from '../../../Dto/StockHistorialDto';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-cotizacion-bien',
  standalone:true,
  imports: [ CommonModule,FormsModule],
  templateUrl: './cotizacionbien.html',
  styleUrls: ['./cotizacionbien.css']

})
export class CotizacionBien {
 historial: StockHistorialDto[] = [];
  cargando = true;

  constructor(private stockHistorialService: StockHistorialService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.cargarHistorial();
  }

  cargarHistorial(): void {
    this.stockHistorialService.getAll().subscribe({
      next: (data) => {
        this.historial = data;
        this.cargando = false;
        this.cdr.detectChanges();
        console.log("datos......:",data)
      },
      error: (err) => {
        console.error('Error al cargar historial', err);
        this.cargando = false;
      }
    });
  }

  






}
