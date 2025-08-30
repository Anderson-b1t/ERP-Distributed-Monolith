
import { Component} from '@angular/core';
import { RouterLink, RouterModule, RouterOutlet } from '@angular/router';
import { Offcanvas } from "../../components/offcanvas/offcanvas";



@Component({
  selector: 'app-area-maquinaria',
    standalone: true,
  imports: [Offcanvas,RouterModule,RouterOutlet,RouterLink],
  templateUrl: './area-maquinaria.html',
  styleUrl: './area-maquinaria.css',

})
export class AreaMaquinaria {



// ngOnInit(): void {
  
// }

}