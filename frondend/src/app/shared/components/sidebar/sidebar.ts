import { Component } from '@angular/core';
import { RouterModule, RouterOutlet } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { RecargaService } from 'src/app/features/inventarios-bienes/services/Reload.service';


@Component({
  selector: 'app-sidebar',
  imports: [RouterModule, ReactiveFormsModule],
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.css'], // ✅ corrije aquí
})
export class Sidebar {
  constructor(public recargaService: RecargaService) {}
  
}

