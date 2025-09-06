import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, AlertController } from '@ionic/angular';
import { AppBlockingService } from '../../services/app-blocking.service';

@Component({
  selector: 'app-app-blocked',
  templateUrl: './app-blocked.component.html',
  styleUrls: ['./app-blocked.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
})
export class AppBlockedComponent implements OnInit {
  blockingConfig: any = null;
  emergencyPassword = '';
  showPasswordInput = false;

  constructor(
    private appBlockingService: AppBlockingService,
    private alertController: AlertController
  ) {}

  ngOnInit() {
    this.appBlockingService.blockingState$.subscribe(config => {
      this.blockingConfig = config;
    });
  }

  /**
   * Muestra el input para contraseña de emergencia
   */
  showEmergencyUnlock() {
    this.showPasswordInput = true;
  }

  /**
   * Intenta desbloquear con contraseña de emergencia
   */
  async tryEmergencyUnlock() {
    if (!this.emergencyPassword.trim()) {
      const alert = await this.alertController.create({
        header: 'Error',
        message: 'Por favor, ingresa la contraseña de emergencia',
        buttons: ['OK']
      });
      await alert.present();
      return;
    }

    const success = this.appBlockingService.unblockWithPassword(this.emergencyPassword);
    
    if (success) {
      const alert = await this.alertController.create({
        header: 'Éxito',
        message: 'Aplicación desbloqueada correctamente',
        buttons: ['OK']
      });
      await alert.present();
      this.showPasswordInput = false;
      this.emergencyPassword = '';
    } else {
      const alert = await this.alertController.create({
        header: 'Error',
        message: 'Contraseña de emergencia incorrecta',
        buttons: ['OK']
      });
      await alert.present();
      this.emergencyPassword = '';
    }
  }

  /**
   * Cancela el intento de desbloqueo
   */
  cancelUnlock() {
    this.showPasswordInput = false;
    this.emergencyPassword = '';
  }

  /**
   * Formatea la fecha de bloqueo
   */
  formatBlockedDate(dateString: string): string {
    if (!dateString) return '';
    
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
