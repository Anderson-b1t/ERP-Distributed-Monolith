import { CommonModule } from "@angular/common";
import { Component, OnInit, ViewEncapsulation } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";

@Component({
  selector: 'app-ModalRegEdiCombustible',
  imports: [CommonModule,ReactiveFormsModule],
  templateUrl: './ModalRegEdiCombustible.html',
  styleUrl: './ModalRegEdiCombustible.css',
  encapsulation: ViewEncapsulation.None,
})
export class ModalRegEdiCombustible implements OnInit {


  ngOnInit(): void {

    
  }

}