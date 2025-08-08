import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonButtons, 
  IonButton, 
  IonIcon, 
  IonContent, 
  IonCard, 
  IonCardHeader, 
  IonCardTitle, 
  IonCardContent, 
  IonBadge, 
  IonSpinner,
  IonAlert,
  IonToast,
  IonSegment,
  IonSegmentButton,
  IonLabel
} from '@ionic/angular/standalone';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { BrowserMultiFormatReader } from '@zxing/library';
import { ApiService } from '../services/api.service';
import { ScannerService, ProductoScanner } from '../services/scanner.service';

interface Producto {
  id: string;
  name: string;
  brand: string;
  brandLogo: string;
  type: string;
  sku: string;
  stock: number;
  price: number;
  priceMayor?: number;
}

@Component({
  selector: 'app-scanner',
  templateUrl: './scanner.component.html',
  styleUrls: ['./scanner.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonIcon,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonBadge,
    IonSpinner,
    IonAlert,
    IonToast,
    IonSegment,
    IonSegmentButton,
    IonLabel
  ]
})
export class ScannerComponent implements OnInit, OnDestroy {
  scanning = false;
  loading = false;
  producto: Producto | null = null;
  error = '';
  scanTimer = 30;
  timerInterval: any;
  selectedPriceType = 'cliente';
  
  // Alertas y toasts
  showAlert = false;
  alertMessage = '';
  showToast = false;
  toastMessage = '';

  constructor(
    private apiService: ApiService,
    private scannerService: ScannerService
  ) {}

  ngOnInit() {
    console.log('Scanner component initialized');
  }

  ngOnDestroy() {
    this.stopTimer();
  }

  async checkCameraAvailability() {
    try {
      console.log('Verificando disponibilidad de cámara...');
      const permissions = await Camera.checkPermissions();
      console.log('Cámara disponible:', permissions);
      return permissions.camera === 'granted' || permissions.camera === 'prompt';
    } catch (error) {
      console.error('Error al verificar disponibilidad de cámara:', error);
      return false;
    }
  }

  async startScan() {
    try {
      console.log('Iniciando scanner...');
      
      // Verificar disponibilidad de cámara primero
      const cameraAvailable = await this.checkCameraAvailability();
      if (!cameraAvailable) {
        this.showError('La cámara no está disponible en este dispositivo.');
        return;
      }
      
      // Verificar permisos
      console.log('Verificando permisos de cámara...');
      const permissions = await Camera.checkPermissions();
      console.log('Permisos actuales:', permissions);
      
      if (permissions.camera !== 'granted') {
        console.log('Solicitando permisos de cámara...');
        const newPermissions = await Camera.requestPermissions();
        console.log('Nuevos permisos:', newPermissions);
        
        if (newPermissions.camera !== 'granted') {
          this.showError('Se requieren permisos de cámara para escanear. Ve a Configuración > Privacidad > Cámara.');
          return;
        }
      }

      this.scanning = true;
      this.producto = null;
      this.error = '';
      this.startTimer();

      console.log('Configurando cámara...');
      
      // Configuración más robusta de la cámara
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera,
        promptLabelHeader: 'Escanear Código',
        promptLabelCancel: 'Cancelar',
        promptLabelPhoto: 'Tomar Foto'
      });

      console.log('Foto tomada, procesando...');

      if (image && image.dataUrl) {
        console.log('Imagen obtenida, procesando código de barras...');
        const sku = await this.processImageForBarcode(image.dataUrl);
        
        if (sku) {
          console.log('SKU detectado:', sku);
          this.buscarProductoPorSKU(sku);
        } else {
          console.log('No se detectó código de barras en la imagen');
          this.showError('No se pudo detectar un código de barras. Inténtalo de nuevo.');
        }
      } else {
        console.log('No se pudo obtener la imagen');
        this.showError('No se pudo acceder a la cámara.');
      }

    } catch (error) {
      console.error('Error al escanear:', error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      if (errorMessage.includes('cancelled') || errorMessage.includes('canceled')) {
        console.log('Usuario canceló el escaneo');
        // No mostrar error si el usuario canceló
      } else if (errorMessage.includes('permission') || errorMessage.includes('denied')) {
        this.showError('Permisos de cámara denegados. Ve a Configuración > Privacidad > Cámara.');
      } else if (errorMessage.includes('camera') || errorMessage.includes('unavailable')) {
        this.showError('La cámara no está disponible. Verifica que no esté siendo usada por otra app.');
      } else {
        this.showError('Error al escanear. Asegúrate de que la cámara esté disponible y que tengas permisos.');
      }
    } finally {
      console.log('Finalizando scanner...');
      this.scanning = false;
      this.stopTimer();
    }
  }

  async processImageForBarcode(imageDataUrl: string): Promise<string | null> {
    try {
      console.log('Procesando imagen para detectar código de barras...');
      
      const img = new Image();
      img.src = imageDataUrl;
      
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      const reader = new BrowserMultiFormatReader();
      
      try {
        const result = await reader.decodeFromImage(img);
        console.log('Código de barras detectado:', result.getText());
        return result.getText();
      } catch (decodeError) {
        console.log('No se pudo decodificar código de barras:', decodeError);
        return null;
      }
    } catch (error) {
      console.error('Error al procesar imagen:', error);
      return null;
    }
  }

  async buscarProductoPorSKU(sku: string) {
    try {
      console.log('Buscando producto con SKU:', sku);
      this.loading = true;
      this.error = '';

      // Limpiar y validar SKU
      const skuLimpio = this.scannerService.limpiarSKU(sku);
      if (!this.scannerService.validarFormatoSKU(skuLimpio)) {
        this.showError('Formato de SKU inválido.');
        return;
      }

      // Consultar API usando el servicio
      this.scannerService.buscarProductoPorSKU(skuLimpio).subscribe({
        next: (productoData: ProductoScanner) => {
          console.log('Producto encontrado:', productoData);
          
          // Mapear datos del producto según la interfaz ProductoScanner
          this.producto = {
            id: skuLimpio,
            name: productoData.nombre || 'Producto sin nombre',
            brand: productoData.marca_nombre || 'Sin marca',
            brandLogo: 'assets/marcas/default.svg',
            type: productoData.tipo_nombre || 'Sin categoría',
            sku: productoData.sku || skuLimpio,
            stock: 0, // No disponible en ProductoScanner
            price: parseFloat(productoData.precio_cliente) || 0,
            priceMayor: parseFloat(productoData.precio_mayorista) || undefined
          };

          this.showSuccess('Producto encontrado');
        },
        error: (error) => {
          console.error('Error al buscar producto:', error);
          this.showError('Producto no encontrado. Verifica el SKU.');
        }
      });

    } catch (error) {
      console.error('Error al buscar producto:', error);
      this.showError('Error al consultar el producto. Inténtalo de nuevo.');
    } finally {
      this.loading = false;
    }
  }

  getDisplayPrice(producto: Producto): number {
    if (this.selectedPriceType === 'mayorista' && producto.priceMayor && producto.priceMayor > 0) {
      return producto.priceMayor;
    }
    return producto.price;
  }

  onPriceTypeChange(event: any) {
    this.selectedPriceType = event.detail.value;
  }

  onImageError(event: any) {
    event.target.src = 'assets/marcas/default.svg';
  }

  startTimer() {
    this.scanTimer = 30;
    this.timerInterval = setInterval(() => {
      this.scanTimer--;
      if (this.scanTimer <= 0) {
        this.stopScan();
      }
    }, 1000);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  stopScan() {
    this.scanning = false;
    this.stopTimer();
  }

  goBack() {
    this.stopScan();
    // Aquí puedes agregar navegación si es necesario
  }

  showError(message: string) {
    this.error = message;
    this.alertMessage = message;
    this.showAlert = true;
  }

  showSuccess(message: string) {
    this.toastMessage = message;
    this.showToast = true;
  }

  dismissAlert() {
    this.showAlert = false;
  }

  dismissToast() {
    this.showToast = false;
  }
} 