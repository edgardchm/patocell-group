import { Component } from '@angular/core';
import { IonContent, IonItem, IonLabel, IonInput, IonButton, IonIcon, IonToast, IonHeader, IonToolbar, IonTitle, IonSpinner } from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../assets/marcas/services/auth.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.scss'],
  standalone: true,
  imports: [IonContent, IonItem, IonLabel, IonInput, IonButton, IonIcon, IonToast, IonHeader, IonToolbar, IonTitle, IonSpinner, FormsModule],
})
export class ChangePasswordComponent {
  passwordData = {
    email: '',
    nueva_password: '',
    confirmar_password: ''
  };
  
  showError = false;
  errorMessage = '';
  showSuccess = false;
  successMessage = '';
  showNewPassword = false;
  showConfirmPassword = false;
  isLoading = false;

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  // Se ejecuta cuando la vista está a punto de entrar
  ionViewWillEnter() {
    this.clearPasswordData();
  }

  // Se ejecuta cuando la vista está a punto de salir
  ionViewWillLeave() {
    this.clearPasswordData();
  }

  // Método para limpiar los datos
  private clearPasswordData() {
    this.passwordData = {
      email: '',
      nueva_password: '',
      confirmar_password: ''
    };
    this.showError = false;
    this.errorMessage = '';
    this.showSuccess = false;
    this.successMessage = '';
    this.showNewPassword = false;
    this.showConfirmPassword = false;
    this.isLoading = false;
  }

  toggleNewPasswordVisibility() {
    this.showNewPassword = !this.showNewPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  goBack() {
    this.router.navigate(['/login']);
  }

  onChangePassword() {
    // Validaciones
    if (!this.passwordData.email || !this.passwordData.nueva_password || !this.passwordData.confirmar_password) {
      this.showError = true;
      this.errorMessage = 'Por favor, completa todos los campos';
      return;
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.passwordData.email)) {
      this.showError = true;
      this.errorMessage = 'Por favor, ingresa un email válido';
      return;
    }

    if (this.passwordData.nueva_password !== this.passwordData.confirmar_password) {
      this.showError = true;
      this.errorMessage = 'Las contraseñas no coinciden';
      return;
    }

    if (this.passwordData.nueva_password.length < 6) {
      this.showError = true;
      this.errorMessage = 'La contraseña debe tener al menos 6 caracteres';
      return;
    }

    this.isLoading = true;
    this.showError = false;
    this.showSuccess = false;

    // Verificar si hay un usuario autenticado
    const currentUser = this.authService.getCurrentUser();

    if (currentUser) {
      // Usuario autenticado - usar el método del servicio
      this.authService.changePassword(
        currentUser.id,
        this.passwordData.nueva_password,
        this.passwordData.confirmar_password
      )
      .then(response => {
        this.isLoading = false;
        this.showSuccess = true;
        this.successMessage = 'Contraseña cambiada exitosamente';
        
        // Limpiar los campos después del éxito
        this.clearPasswordData();
        
        // Redirigir al login después de 2 segundos
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      })
      .catch(error => {
        this.isLoading = false;
        this.showError = true;
        this.errorMessage = error.message || 'Error de conexión. Verifica tu conexión a internet';
        console.error('Error:', error);
      });
    } else {
      // Usuario no autenticado - usar forgot password
      this.authService.forgotPassword(
        this.passwordData.email,
        this.passwordData.nueva_password,
        this.passwordData.confirmar_password
      )
      .then(response => {
        this.isLoading = false;
        this.showSuccess = true;
        this.successMessage = 'Contraseña cambiada exitosamente';
        
        // Limpiar los campos después del éxito
        this.clearPasswordData();
        
        // Redirigir al login después de 2 segundos
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      })
      .catch(error => {
        this.isLoading = false;
        this.showError = true;
        this.errorMessage = error.message || 'Error de conexión. Verifica tu conexión a internet';
        console.error('Error:', error);
      });
    }
  }
}
