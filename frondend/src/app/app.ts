import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { RecepcionBienesService } from './features/inventarios-bienes/services/RecepcionBienes.service';
import { CommonModule } from '@angular/common';
import { NgbDatepickerModule, NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterOutlet, NgbDatepickerModule, NgbDropdownModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  constructor(private registroBienService: RecepcionBienesService) {}
  ngOnInit() {}
}
