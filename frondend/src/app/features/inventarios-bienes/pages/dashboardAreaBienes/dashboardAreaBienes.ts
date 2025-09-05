
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [BaseChartDirective, CommonModule ],
  templateUrl: './dashboardAreaBienes.html',
  styleUrls: ['./dashboardAreaBienes.css']   // 👈 corregido
})
export class DashboardAreaBienes {
   // 📊 Datos de ejemplo
  bienesTotales = 120;
  bienesConsumidos = 45;
  bienesDisponibles = 75;

  maquinariaTotal = 30;
  maquinariaOperativa = 22;
  maquinariaEnMantenimiento = 8;

  // Pie Chart - Bienes
  bienesChartData: ChartConfiguration<'pie'>['data'] = {
    labels: ['Consumidos', 'Disponibles'],
    datasets: [
      {
        data: [this.bienesConsumidos, this.bienesDisponibles],
        backgroundColor: ['#dc3545', '#28a745'],
      },
    ],
  };
  bienesChartOptions: ChartOptions<'pie'> = {
    responsive: true,
    plugins: { legend: { position: 'bottom' } }
  };

  // Doughnut Chart - Maquinaria
  maquinariaChartData: ChartConfiguration<'doughnut'>['data'] = {
    labels: ['Operativa', 'En mantenimiento'],
    datasets: [
      {
        data: [this.maquinariaOperativa, this.maquinariaEnMantenimiento],
        backgroundColor: ['#007bff', '#ffc107'],
      },
    ],
  };
  maquinariaChartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    plugins: { legend: { position: 'bottom' } }
  };

  // Line Chart - Consumo mensual
  consumoChartData: ChartConfiguration<'line'>['data'] = {
    labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
    datasets: [
      {
        data: [10, 15, 8, 20, 25, 18],
        label: 'Consumo Bienes',
        borderColor: '#dc3545',
        fill: false,
      },
      {
        data: [5, 12, 9, 17, 22, 15],
        label: 'Consumo Maquinaria',
        borderColor: '#007bff',
        fill: false,
      },
    ],
  };
  consumoChartOptions: ChartOptions<'line'> = {
    responsive: true,
    plugins: { legend: { position: 'bottom' } }
  };
}
