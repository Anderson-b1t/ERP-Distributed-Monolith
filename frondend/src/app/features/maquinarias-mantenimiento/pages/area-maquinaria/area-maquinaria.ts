import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Offcanvas } from "src/app/features/maquinarias-mantenimiento/components/offcanvas/offcanvas";
import { TablaMaquinaria } from "src/app/features/maquinarias-mantenimiento/components/Tabla/TablaMaquinaria";

@Component({
  selector: 'app-area-maquinaria',
    standalone: true,
  imports: [Offcanvas, TablaMaquinaria,RouterModule],
  templateUrl: './area-maquinaria.html',
  styleUrl: './area-maquinaria.css',

})
export class AreaMaquinaria implements OnInit{



ngOnInit(): void {
  
}
}
