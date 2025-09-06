import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, AlertController, ToastController } from '@ionic/angular';
import { AppBlockingService } from '../../services/app-blocking.service';

@Component({
  selector: 'app-creator-access',
  templateUrl: './creator-access.component.html',
  styleUrls: ['./creator-access.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
})
export class CreatorAccessComponent implements OnInit {
  accessCode = '';
  isAuthenticated = false;
  blockingConfig: any = null;
  isEditing = false;
  
  // Formulario de edición
  editForm = {
    message: '',
    contactInfo: '',
    emergencyPassword: ''
  };

  constructor(
    private appBlockingService: AppBlockingService,
    private alertController: AlertController,
    private toastController: ToastController
  ) {}

  ngOnInit() {
    this.appBlockingService.blockingState$.subscribe(config => {
      this.blockingConfig = config;
      if (this.isAuthenticated) {
        this.editForm = {
          message: config.message,
          contactInfo: config.contactInfo,
          emergencyPassword: config.emergencyPassword
        };
      }
    });
  }

  /**
   * Verifica el código de acceso del creador
   */
  async verifyAccess() {
    if (!this.accessCode.trim()) {
      this.showToast('Por favor, ingresa el código de acceso', 'danger');
      return;
    }

    if (this.appBlockingService.verifyCreatorAccess(this.accessCode)) {
      this.isAuthenticated = true;
      this.accessCode = '';
      this.showToast('Acceso autorizado', 'success');
    } else {
      this.showToast('Código de acceso incorrecto', 'danger');
      this.accessCode = '';
    }
  }

  /**
   * Cierra la sesión del creador
   */
  logout() {
    this.isAuthenticated = false;
    this.isEditing = false;
    this.accessCode = '';
  }

  /**
   * Bloquea la aplicación
   */
  async blockApp() {
    const alert = await this.alertController.create({
      header: 'Confirmar Bloqueo',
      message: '¿Estás seguro de que quieres bloquear la aplicación?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Bloquear',
          handler: () => {
            this.appBlockingService.blockApp();
            this.showToast('Aplicación bloqueada', 'success');
          }
        }
      ]
    });
    
    await alert.present();
  }

  /**
   * Desbloquea la aplicación
   */
  async unblockApp() {
    const alert = await this.alertController.create({
      header: 'Confirmar Desbloqueo',
      message: '¿Estás seguro de que quieres desbloquear la aplicación?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Desbloquear',
          handler: () => {
            this.appBlockingService.unblockApp();
            this.showToast('Aplicación desbloqueada', 'success');
          }
        }
      ]
    });
    
    await alert.present();
  }

  /**
   * Inicia la edición de la configuración
   */
  startEditing() {
    this.isEditing = true;
  }

  /**
   * Cancela la edición
   */
  cancelEditing() {
    this.isEditing = false;
    if (this.blockingConfig) {
      this.editForm = {
        message: this.blockingConfig.message,
        contactInfo: this.blockingConfig.contactInfo,
        emergencyPassword: this.blockingConfig.emergencyPassword
      };
    }
  }

  /**
   * Guarda los cambios de la configuración
   */
  async saveChanges() {
    if (!this.editForm.message.trim()) {
      this.showToast('El mensaje de bloqueo es requerido', 'danger');
      return;
    }

    if (!this.editForm.contactInfo.trim()) {
      this.showToast('La información de contacto es requerida', 'danger');
      return;
    }

    if (!this.editForm.emergencyPassword.trim()) {
      this.showToast('La contraseña de emergencia es requerida', 'danger');
      return;
    }

    this.appBlockingService.updateConfig({
      message: this.editForm.message.trim(),
      contactInfo: this.editForm.contactInfo.trim(),
      emergencyPassword: this.editForm.emergencyPassword.trim()
    });

    this.isEditing = false;
    this.showToast('Configuración actualizada', 'success');
  }

  /**
   * Muestra un toast
   */
  private async showToast(message: string, color: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 3000,
      color: color,
      position: 'top'
    });
    await toast.present();
  }

  /**
   * Formatea la fecha de bloqueo
   */
  formatBlockedDate(dateString: string): string {
    if (!dateString) return 'Nunca';
    
    const date = new Date(dateString);
    return date.toLocaleString('es-CL', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
