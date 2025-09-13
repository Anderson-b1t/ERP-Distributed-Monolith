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

      // Redirigir solo después de emitir rol
      const role = this.authService.getRole();
      setTimeout(() => {
        if (role === 'Administrador') {
          this.router.navigate(['/dashboard']);
        } else if (role === 'Almacenero') {
          this.router.navigate(['/dashboardAreaBienes']);
          console.log("ver"+role)
        }else if (role === 'RH') {
          this.router.navigate(['/dashboard-rec-hum']);
          console.log("ver"+role)
        } else {
          this.router.navigate(['/Aut']);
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