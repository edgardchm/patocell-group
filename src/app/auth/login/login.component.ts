import { Component, OnInit, OnDestroy } from '@angular/core';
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
export class LoginComponent implements OnInit, OnDestroy {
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

  ngOnInit() {
    this.clearLoginData();
  }

  ngOnDestroy() {
    // No limpiar datos aquí para evitar problemas de navegación
  }

  // Método para limpiar los datos de ingreso
  private clearLoginData() {
    // Solo limpiar si no estamos en proceso de login
    if (!this.isLoading) {
      this.credentials = {
        email: '',
        password: ''
      };
      this.showError = false;
      this.errorMessage = '';
      this.showPassword = false;
    }
    // Siempre resetear el estado de carga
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

    // Validar formato de email básico
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.credentials.email)) {
      this.showError = true;
      this.errorMessage = 'Por favor, ingresa un email válido';
      return;
    }

    this.isLoading = true;
    this.showError = false;

    console.log('Iniciando proceso de login...');

    // Usar fetch directamente ya que Angular HTTP tiene problemas de CORS
    this.authService.testLoginWithFetch(this.credentials.email, this.credentials.password)
      .then(response => {
        console.log('Respuesta del servidor:', response);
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
          
          console.log('Usuario creado:', user);
          
          // Guardar en localStorage y actualizar el estado
          localStorage.setItem('currentUser', JSON.stringify(user));
          this.authService['tokenService'].setToken(response.token);
          this.authService['currentUserSubject'].next(user);
          
          console.log('Navegando al dashboard...');
          this.router.navigate(['/dashboard']).then(success => {
            console.log('Navegación exitosa:', success);
          }).catch(error => {
            console.error('Error en navegación:', error);
          });
        } else {
          this.showError = true;
          this.errorMessage = 'Error en la respuesta del servidor';
        }
      })
      .catch(error => {
        console.error('Error en login:', error);
        this.isLoading = false;
        this.showError = true;
        
        // Mensaje de error más específico
        if (error.message && error.message.includes('401')) {
          this.errorMessage = 'Credenciales incorrectas';
        } else if (error.message && error.message.includes('404')) {
          this.errorMessage = 'Servidor no encontrado';
        } else if (error.message && error.message.includes('500')) {
          this.errorMessage = 'Error interno del servidor';
        } else {
          this.errorMessage = 'Error de conexión. Verifica tu conexión a internet';
        }
      });
  }
}
