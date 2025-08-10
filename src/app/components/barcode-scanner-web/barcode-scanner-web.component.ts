import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, ModalController } from '@ionic/angular';
import { BrowserMultiFormatReader } from '@zxing/library';

@Component({
  selector: 'app-barcode-scanner-web',
  templateUrl: './barcode-scanner-web.component.html',
  styleUrls: ['./barcode-scanner-web.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class BarcodeScannerWebComponent implements OnInit, OnDestroy {
  private codeReader: BrowserMultiFormatReader;
  public scanning = false;
  public error = '';

  constructor(private modalController: ModalController) {
    this.codeReader = new BrowserMultiFormatReader();
  }

  ngOnInit() {
    this.iniciarScanner();
  }

  ngOnDestroy() {
    this.detenerScanner();
  }

  /**
   * Inicia el scanner de códigos de barras
   */
  async iniciarScanner() {
    try {
      this.scanning = true;
      this.error = '';

      // Obtener acceso a la cámara
      const videoInputDevices = await this.codeReader.listVideoInputDevices();
      
      if (videoInputDevices.length === 0) {
        throw new Error('No se encontraron cámaras disponibles');
      }

      // Usar la primera cámara disponible
      const deviceId = videoInputDevices[0].deviceId;
      
      // Iniciar el scanner
      await this.codeReader.decodeFromVideoDevice(
        deviceId,
        'video-preview',
        (result, error) => {
          if (result) {
            console.log('Código detectado:', result.getText());
            this.codigoDetectado(result.getText());
          }
          
          if (error && error.name !== 'NotFoundException') {
            console.error('Error en scanner:', error);
            this.error = 'Error al escanear: ' + error.message;
          }
        }
      );

    } catch (error) {
      console.error('Error al iniciar scanner:', error);
      this.error = 'Error al acceder a la cámara: ' + (error as Error).message;
      this.scanning = false;
    }
  }

  /**
   * Procesa el código detectado
   */
  codigoDetectado(codigo: string) {
    this.detenerScanner();
    this.modalController.dismiss({
      result: codigo
    });
  }

  /**
   * Detiene el scanner
   */
  detenerScanner() {
    try {
      this.codeReader.reset();
      this.scanning = false;
    } catch (error) {
      console.error('Error al detener scanner:', error);
    }
  }

  /**
   * Cierra el modal sin resultado
   */
  cancelar() {
    this.detenerScanner();
    this.modalController.dismiss();
  }
} 