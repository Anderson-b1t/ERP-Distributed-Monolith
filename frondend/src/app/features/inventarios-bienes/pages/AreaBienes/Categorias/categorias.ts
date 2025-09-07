import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';

@Component({
  selector: 'app-categorias',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './categorias.html',
  styleUrl: './categorias.css'
})
export class Categorias {
activeTab: string = 'categorias';
  filtro: string = '';
  nuevaCategoria: string = '';

  categorias: string[] = ['Electrónica', 'Ropa', 'Alimentos', 'Muebles'];

  particularidades = [
    { nombre: 'Electrónica', descripcion: 'Dispositivos tecnológicos y accesorios modernos.' },
    { nombre: 'Ropa', descripcion: 'Prendas de vestir para todas las edades y estilos.' },
    { nombre: 'Alimentos', descripcion: 'Productos comestibles y bebidas variadas.' },
    { nombre: 'Muebles', descripcion: 'Artículos para el hogar y oficina.' }
  ];

  get categoriasFiltradas() {
    return this.categorias.filter(c =>
      c.toLowerCase().includes(this.filtro.toLowerCase())
    );
  }

  registrarCategoria() {
    if (this.nuevaCategoria.trim() !== '') {
      this.categorias.push(this.nuevaCategoria.trim());
      this.nuevaCategoria = '';
      this.activeTab = 'categorias'; // volver a lista
    }
  }
}