import { Component } from '@angular/core';
import { IonContent, IonItem, IonLabel, IonInput, IonButton, IonIcon, IonToast, IonHeader, IonToolbar, IonTitle, IonSpinner } from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../assets/marcas/services/auth.service';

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
  ) {
    console.log('LoginComponent constructor ejecutado');
  }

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

  goToChangePassword() {
    console.log('Click detectado en span');
    console.log('goToChangePassword() llamado');
    console.log('Navegando a /change-password');
    
    // Verificar si el usuario está autenticado
    const isAuthenticated = this.authService.isAuthenticated();
    console.log('Usuario autenticado:', isAuthenticated);
    
    this.router.navigate(['/change-password']).then(
      (success) => {
        console.log('Navegación exitosa:', success);
      },
      (error) => {
        console.error('Error en navegación:', error);
      }
    );
  }

  onLogin() {
    if (!this.credentials.email || !this.credentials.password) {
      this.showError = true;
      this.errorMessage = 'Por favor, completa todos los campos';
      return;
    }

    this.isLoading = true;
    this.showError = false;

    // Usar fetch directamente ya que Angular HTTP tiene problemas de CORS
    this.authService.testLoginWithFetch(this.credentials.email, this.credentials.password)
      .then(response => {
        this.isLoading = false;
        
        // Procesar la respuesta exitosa
        if (response && response.token && response.user) {
          // Crear objeto usuario
          const user = {
            id: response.user.id,
            email: response.user.email,
            nombre: response.user.nombre,
            rol: response.user.rol
          };
          
          // Guardar en localStorage y actualizar el estado
          localStorage.setItem('currentUser', JSON.stringify(user));
          this.authService['tokenService'].setToken(response.token);
          this.authService['currentUserSubject'].next(user);
          
          this.router.navigate(['/dashboard']);
        } else {
          this.showError = true;
          this.errorMessage = 'Error en la respuesta del servidor';
        }
      })
      .catch(error => {
        this.isLoading = false;
        this.showError = true;
        this.errorMessage = 'Error de conexión. Verifica tu conexión a internet';
      });
  }
}
