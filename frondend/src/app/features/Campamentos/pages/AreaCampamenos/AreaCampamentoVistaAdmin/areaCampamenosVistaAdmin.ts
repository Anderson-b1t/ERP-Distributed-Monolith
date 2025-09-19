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
  templateUrl: './areaCampamenosVistaAdmin.html',
  styleUrl: './areaCampamenosVistaAdmin.css',
})
export class AreaCampamenosVistaAdminComponent implements OnInit {
  role: string = '';
  private roleSub: Subscription | undefined;

  constructor(
    public authService: AuthService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.roleSub = this.authService.role$.subscribe((role) => {
      this.role = role ?? '';
      this.cdr.detectChanges();
    });
  }
}
