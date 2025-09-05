import { Component, OnDestroy, OnInit } from '@angular/core';
import { RouterModule, RouterOutlet } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { AuthService } from 'src/app/features/Aut/services/Auth.service';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterModule, ReactiveFormsModule, CommonModule],
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.css'], // ✅ corrije aquí
})
export class Sidebar implements OnInit, OnDestroy {
  role: string = '';
   private roleSub: Subscription | undefined;

  constructor(public authService: AuthService) {}

 ngOnInit(): void {
    this.roleSub = this.authService.role$.subscribe((role) => {
      this.role = role ?? '';
      console.log('🎯 Rol detectado en Sidebar:', this.role); // <- ¡DEBE imprimir algo!
    });
  }

  ngOnDestroy(): void {
    this.roleSub?.unsubscribe();
  }
}