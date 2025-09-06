import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface BlockingConfig {
  isBlocked: boolean;
  message: string;
  contactInfo: string;
  blockedAt: string | null;
  emergencyPassword: string;
  creatorAccessCode: string;
}

@Injectable({
  providedIn: 'root'
})
export class AppBlockingService {
  private readonly STORAGE_KEY = 'app_blocking_config';
  private readonly DEFAULT_EMERGENCY_PASSWORD = 'EMERGENCY2024';
  private readonly CREATOR_ACCESS_CODE = 'ADMINANSTHAP1993';
  
  private blockingSubject = new BehaviorSubject<BlockingConfig>(this.getDefaultConfig());
  public blockingState$ = this.blockingSubject.asObservable();

  constructor() {
    this.loadConfig();
  }

  /**
   * Obtiene la configuración por defecto
   */
  private getDefaultConfig(): BlockingConfig {
    return {
      isBlocked: false,
      message: 'La aplicación ha sido bloqueada temporalmente. Por favor, contacta al administrador.',
      contactInfo: 'Contacto: +56 9 6401 6061 | Email: edgard.ch.molina@gmail.com',
      blockedAt: null,
      emergencyPassword: this.DEFAULT_EMERGENCY_PASSWORD,
      creatorAccessCode: this.CREATOR_ACCESS_CODE
    };
  }

  /**
   * Carga la configuración desde localStorage
   */
  private loadConfig(): void {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        const config = JSON.parse(saved);
        this.blockingSubject.next(config);
      }
    } catch (error) {
      console.error('Error al cargar configuración de bloqueo:', error);
    }
  }

  /**
   * Guarda la configuración en localStorage
   */
  private saveConfig(config: BlockingConfig): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(config));
      this.blockingSubject.next(config);
    } catch (error) {
      console.error('Error al guardar configuración de bloqueo:', error);
    }
  }

  /**
   * Bloquea la aplicación
   */
  blockApp(message?: string, contactInfo?: string): void {
    const currentConfig = this.blockingSubject.value;
    const newConfig: BlockingConfig = {
      ...currentConfig,
      isBlocked: true,
      message: message || currentConfig.message,
      contactInfo: contactInfo || currentConfig.contactInfo,
      blockedAt: new Date().toISOString()
    };
    
    this.saveConfig(newConfig);
    console.log('Aplicación bloqueada:', newConfig);
  }

  /**
   * Desbloquea la aplicación
   */
  unblockApp(): void {
    const currentConfig = this.blockingSubject.value;
    const newConfig: BlockingConfig = {
      ...currentConfig,
      isBlocked: false,
      blockedAt: null
    };
    
    this.saveConfig(newConfig);
    console.log('Aplicación desbloqueada');
  }

  /**
   * Desbloquea la aplicación usando contraseña de emergencia
   */
  unblockWithPassword(password: string): boolean {
    const currentConfig = this.blockingSubject.value;
    
    if (password === currentConfig.emergencyPassword) {
      this.unblockApp();
      return true;
    }
    
    return false;
  }

  /**
   * Actualiza la configuración de bloqueo
   */
  updateConfig(config: Partial<BlockingConfig>): void {
    const currentConfig = this.blockingSubject.value;
    const newConfig: BlockingConfig = {
      ...currentConfig,
      ...config
    };
    
    this.saveConfig(newConfig);
  }

  /**
   * Verifica si la aplicación está bloqueada
   */
  isAppBlocked(): boolean {
    return this.blockingSubject.value.isBlocked;
  }

  /**
   * Obtiene la configuración actual
   */
  getCurrentConfig(): BlockingConfig {
    return this.blockingSubject.value;
  }

  /**
   * Resetea la configuración a los valores por defecto
   */
  resetConfig(): void {
    const defaultConfig = this.getDefaultConfig();
    this.saveConfig(defaultConfig);
  }

  /**
   * Cambia la contraseña de emergencia
   */
  changeEmergencyPassword(newPassword: string): void {
    const currentConfig = this.blockingSubject.value;
    const newConfig: BlockingConfig = {
      ...currentConfig,
      emergencyPassword: newPassword
    };
    
    this.saveConfig(newConfig);
  }

  /**
   * Verifica si el código de acceso es válido para el creador
   */
  verifyCreatorAccess(accessCode: string): boolean {
    return accessCode === this.CREATOR_ACCESS_CODE;
  }

  /**
   * Obtiene el código de acceso del creador (solo para debugging)
   */
  getCreatorAccessCode(): string {
    return this.CREATOR_ACCESS_CODE;
  }
}
