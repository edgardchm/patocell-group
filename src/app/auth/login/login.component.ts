import { Component } from '@angular/core';
import { IonContent, IonItem, IonLabel, IonInput, IonButton, IonIcon, IonToast, IonHeader, IonToolbar, IonTitle, IonSpinner } from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  standalone: true,
  imports: [IonContent, IonItem, IonLabel, IonInput, IonButton, IonIcon, IonToast, IonHeader, IonToolbar, IonTitle, IonSpinner, FormsModule],
})
export class LoginComponent {
  credentials = {
    email: '',
    password: ''
  };
  
  showError = false;
  errorMessage = '';
  showPassword = false;
  isLoading = false;

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  // Se ejecuta cuando la vista está a punto de entrar
  ionViewWillEnter() {
    this.clearLoginData();
  }

  // Se ejecuta cuando la vista está a punto de salir
  ionViewWillLeave() {
    this.clearLoginData();
  }

  // Método para limpiar los datos de ingreso
  private clearLoginData() {
    this.credentials = {
      email: '',
      password: ''
    };
    this.showError = false;
    this.errorMessage = '';
    this.showPassword = false;
    this.isLoading = false;
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  onLogin() {
    if (!this.credentials.email || !this.credentials.password) {
      this.showError = true;
      this.errorMessage = 'Por favor, completa todos los campos';
      return;
    }

    this.isLoading = true;
    this.showError = false;

    this.authService.login(this.credentials.email, this.credentials.password)
      .subscribe({
        next: (success) => {
          this.isLoading = false;
          if (success) {
            // Login exitoso
            this.router.navigate(['/dashboard']);
          } else {
            // Login fallido
            this.showError = true;
            this.errorMessage = 'Credenciales incorrectas. Verifica tu email y contraseña';
          }
        },
        error: (error) => {
          this.isLoading = false;
          this.showError = true;
          
          // Manejar diferentes tipos de errores
          if (error.status === 401) {
            this.errorMessage = 'Credenciales incorrectas. Verifica tu email y contraseña';
          } else if (error.status === 0 || error.status === 500) {
            this.errorMessage = 'Error del servidor. Intenta más tarde';
          } else if (error.status === 404) {
            this.errorMessage = 'Servicio no disponible. Verifica tu conexión';
          } else {
          this.errorMessage = 'Error de conexión. Verifica tu conexión a internet';
          }
          
          console.error('Error en login:', error);
        }
      });
  }
}
