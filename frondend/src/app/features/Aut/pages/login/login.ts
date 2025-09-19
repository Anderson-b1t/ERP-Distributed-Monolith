import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '@/src/app/features/Aut/services/Auth.service';
import { LoginRequestDto } from 'src/app/features/Aut/Dto/LoguinDto';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { NgbCarouselModule } from '@ng-bootstrap/ng-bootstrap';  // Importar el NgbCarouselModule

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, NgbCarouselModule], // Incluir el módulo de Carousel
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
})
export class LoginComponent {
  loginForm: FormGroup;
  loading: boolean = false;
  errorMessage: string = '';
  
  // Definir las imágenes para el carousel
images = [
  
   'assets/img/Forestal.png',
  'assets/img/ForestalRichard.png',
  'assets/img/ForestalRichard1.png',
  'assets/img/ForestalRichard2.png'
];
  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      nombreUsuario: ['', Validators.required],
      contrasena: ['', Validators.required],
    });
  }

onSubmit(): void {
  if (this.loginForm.invalid) return;

  this.loading = true;
  this.errorMessage = '';

  const credentials: LoginRequestDto = this.loginForm.value;

  this.authService.login(credentials).subscribe({
    next: (response) => {
      // Guardar token y emitir rol
      this.authService.setToken(response.token);

      const role = this.authService.getRole();

      setTimeout(() => {
        switch (role) {
          case 'Administrador':
            // Dashboard general del Admin
            this.router.navigate(['/dashboard']);
            break;

          case 'Almacenero':
            // Dashboard de área de bienes
            this.router.navigate(['/dashboardAreaBienes']);
            break;

          case 'RH':
            // Dashboard de Recursos Humanos
            this.router.navigate(['/dashboard-rec-hum']);
            break;
          case 'AlmaceneroCampamento':
            // Dashboard del área de campamentos, redirige según su almacén
            this.router.navigate(['/dasboardCampamentos']);
            break;

          default:
            this.router.navigate(['/Aut']);
            break;
        }
      }, 0);
    },
    error: (err) => {
      setTimeout(() => {
        this.errorMessage = 'Usuario o contraseña incorrectos';
        this.loading = false;
      });
      console.error(err);
    },
    complete: () => {
      setTimeout(() => (this.loading = false));
    },
  });
}


}