import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule, NgbPaginationModule, NgbTypeaheadModule } from '@ng-bootstrap/ng-bootstrap';
import { TablaRegistrobienComponent } from '../AreaBienes/Tabla/tablaRegistrobien';
import { Offcanvas } from '../../components/offcanvas/offcanvas';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-area-campamento',
  standalone: true,
  imports: [
        FormsModule,
    NgbTypeaheadModule,
    NgbPaginationModule,
    ReactiveFormsModule,
    CommonModule,
    NgbModule,
    Offcanvas,
    RouterLink,
  ],
  templateUrl: './area-campamento.html',
  styleUrl: './area-campamento.css',
})
export class AreaCampamento {}
