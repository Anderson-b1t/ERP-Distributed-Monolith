import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '@/src/app/features/Aut/services/Auth.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.css'], // ✅ corrije aquí
})
export class Sidebar implements OnInit  {
  role: string = '';
   private roleSub: Subscription | undefined;
     isCollapsed = false;

 constructor(public authService: AuthService, private cdr: ChangeDetectorRef ) {
   
  }
  
  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
  }

 ngOnInit(): void {
    this.roleSub = this.authService.role$.subscribe((role) => {
      this.role = role ?? '';
       this.cdr.detectChanges();
    
    });
  }

  ngOnDestroy(): void {
    this.roleSub?.unsubscribe();
  }
}