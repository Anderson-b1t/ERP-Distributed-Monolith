import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-configurar-personal',
  imports: [CommonModule, FormsModule],
  templateUrl: './configurarPersonal.html',
  styleUrl: './configurarPersonal.css',
  standalone:true,
})
export class ConfigurarPersonal {

}
