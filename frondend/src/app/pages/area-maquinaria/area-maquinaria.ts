import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Offcanvas } from "../../components/offcanvas/offcanvas";
import { TablaMaquinaria } from "./listado-maquinaria/TablaMaquinaria";
import { ServicioMaquinaria } from '../../Services/sMaquinaria/ServicioMaquinaria';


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
