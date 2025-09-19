import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterLink, RouterModule, RouterOutlet } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../../Aut/services/Auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-area-maquinaria',
  standalone: true,
  imports: [RouterModule, RouterOutlet, RouterLink, FormsModule, ReactiveFormsModule, CommonModule],
  templateUrl: './areaCampamenosVsitaAlmac.html',
})
export class AreaCampamenosVistaAlmaceneroComponent implements OnInit {
 

  constructor(
   
  ) {}

  ngOnInit(): void {
    
  }
}
