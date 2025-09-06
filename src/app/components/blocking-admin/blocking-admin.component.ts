import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, AlertController, ToastController } from '@ionic/angular';
import { AppBlockingService, BlockingConfig } from '../../services/app-blocking.service';

@Component({
  selector: 'app-blocking-admin',
  templateUrl: './blocking-admin.component.html',
  styleUrls: ['./blocking-admin.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
})
export class BlockingAdminComponent implements OnInit {
  blockingConfig: BlockingConfig | null = null;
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
      this.editForm = {
        message: config.message,
        contactInfo: config.contactInfo,
        emergencyPassword: config.emergencyPassword
      };
    });
  }

  /**
   * Bloquea la aplicación
   */
  async blockApp() {
    const alert = await this.alertController.create({
      header: 'Confirmar Bloqueo',
      message: '¿Estás seguro de que quieres bloquear la aplicación? Los usuarios no podrán acceder hasta que la desbloquees.',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Bloquear',
          handler: () => {
            this.appBlockingService.blockApp();
            this.showToast('Aplicación bloqueada correctamente', 'success');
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
            this.showToast('Aplicación desbloqueada correctamente', 'success');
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
    this.showToast('Configuración actualizada correctamente', 'success');
  }

  /**
   * Resetea la configuración a los valores por defecto
   */
  async resetConfig() {
    const alert = await this.alertController.create({
      header: 'Confirmar Reset',
      message: '¿Estás seguro de que quieres resetear la configuración a los valores por defecto?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Resetear',
          handler: () => {
            this.appBlockingService.resetConfig();
            this.showToast('Configuración reseteada correctamente', 'success');
          }
        }
      ]
    });
    
    await alert.present();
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
