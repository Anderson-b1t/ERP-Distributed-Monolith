import { Component } from '@angular/core';

@Component({
  selector: 'app-dashboard-area-bienes',
  standalone: true,
  templateUrl: './dashboardAreaBienes.html',
  styleUrls: ['./dashboardAreaBienes.css'],
})
export class DashboardAreaBienes {
  // Datos de ejemplo
  bienesTotales = 120;
  bienesConsumidos = 45;
  bienesDisponibles = 75;
  maquinariaTotal = 50;
  maquinariaOperativa = 35;
  maquinariaInactiva = 15;

  // Calculamos porcentaje para gráficos simples
  get bienesConsumidosPercent() {
    return Math.round((this.bienesConsumidos / this.bienesTotales) * 100);
  }

  get bienesDisponiblesPercent() {
    return Math.round((this.bienesDisponibles / this.bienesTotales) * 100);
  }

  get maquinariaOperativaPercent() {
    return Math.round((this.maquinariaOperativa / this.maquinariaTotal) * 100);
  }

  get maquinariaInactivaPercent() {
    return Math.round((this.maquinariaInactiva / this.maquinariaTotal) * 100);
  }
}
