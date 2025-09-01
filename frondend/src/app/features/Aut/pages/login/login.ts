import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from 'src/app/features/Aut/services/Auth.service';
import { LoginRequestDto } from 'src/app/features/Aut/Dto/LoguinDto';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
})
export class LoginComponent {
  loginForm: FormGroup;
  loading: boolean = false;
  errorMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
     private router: Router   // ✅ inyectar Router
  ) {
    // Definir formulario reactivo
    this.loginForm = this.fb.group({
      nombreUsuario: ['', Validators.required],
      contrasena: ['', Validators.required],
    });
  }

  // Método para enviar login
  onSubmit(): void {
    if (this.loginForm.invalid) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    const credentials: LoginRequestDto = this.loginForm.value;

    this.authService.login(credentials).subscribe({
      next: (response) => {
        // Guardar token
        console.log('Login exitoso ✅', response);

        this.authService.setToken(response.token);
        localStorage.setItem('token', response.token);

        // Redirigir al dashboard con Angular Router
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.errorMessage = 'Usuario o contraseña incorrectos';
        console.error(err);
      },
      complete: () => {
        this.loading = false;
      },
    });
  }
}
