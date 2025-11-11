import { CommonModule } from "@angular/common";
import { Component, OnInit, ViewEncapsulation } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";

@Component({
  selector: 'app-ModalRegEdiRepuesto',
  imports: [CommonModule,ReactiveFormsModule],
  templateUrl: './ModalRegEdiRepuesto.html',
  styleUrl: './ModalRegEdiRepuesto.css',
  encapsulation: ViewEncapsulation.None,
})
export class ModalRegEdiRepuesto implements OnInit {


  ngOnInit(): void {

    
  }

}