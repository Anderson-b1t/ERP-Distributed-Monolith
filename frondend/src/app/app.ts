import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { RegistroBienService } from '../app/features/inventarios-bienes/services/registroBIen.service';


@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  constructor(private registroBienService: RegistroBienService) {}
    ngOnInit() {
    // 🚀 Precargo los bienes al iniciar la aplicación
    this.registroBienService.getRegistrosPaginados(
      1,                      // página inicial
      10,                     // tamaño de página
      '',                     // sin filtro
      false                   // no filtrar stock bajo
    ).subscribe();
  }
}
