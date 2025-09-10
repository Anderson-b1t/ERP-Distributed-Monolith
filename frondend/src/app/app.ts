import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { RecepcionBienesService } from './features/inventarios-bienes/services/RecepcionBienes.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  constructor(private registroBienService: RecepcionBienesService) {}
    ngOnInit() {
 
}
}