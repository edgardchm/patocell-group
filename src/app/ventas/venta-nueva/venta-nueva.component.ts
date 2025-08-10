import { Component, OnInit } from '@angular/core';
import { HeaderComponent } from '../../components/header/header.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ScannerService } from '../../../assets/marcas/services/scanner.service';
import { IonicModule, ModalController } from '@ionic/angular';
import { BarcodeScannerWebComponent } from '../../components/barcode-scanner-web/barcode-scanner-web.component';
import { ZXingScannerModule } from '@zxing/ngx-scanner';
import { BarcodeFormat } from '@zxing/library';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

@Component({
  selector: 'app-venta-nueva',
  templateUrl: './venta-nueva.component.html',
  styleUrls: ['./venta-nueva.component.scss'],
  standalone: true,
  imports: [
    HeaderComponent, 
    CommonModule, 
    FormsModule,
    IonicModule,
    ZXingScannerModule
  ]
})
export class VentaNuevaComponent implements OnInit {

  // Campo de búsqueda
  skuBusqueda: string = '';
  
  // Producto encontrado
  productoEncontrado: any | null = null; // Changed type to any as ProductoScanner is removed
  
  // Cantidad del producto
  cantidad: number = 1;
  
  // Estados
  loading: boolean = false;
  error: string = '';
  showToast: boolean = false;
  toastMessage: string = '';
  toastColor: string = 'success';

  // Propiedades para el scanner
  scanning = false;
  scannerEnabled = false;
  supportedFormats: BarcodeFormat[] = [
    BarcodeFormat.QR_CODE,
    BarcodeFormat.EAN_13,
    BarcodeFormat.EAN_8,
    BarcodeFormat.CODE_128,
    BarcodeFormat.CODE_39,
    BarcodeFormat.UPC_A,
    BarcodeFormat.UPC_E
  ];

  constructor(
    private scannerService: ScannerService, 
    private modalController: ModalController
  ) { }

  ngOnInit() {}

  /**
   * Busca un producto por SKU
   */
  buscarProducto() {
    if (!this.skuBusqueda.trim()) {
      this.mostrarError('Por favor, ingresa un SKU para buscar');
      return;
    }

    const skuLimpio = this.scannerService.limpiarSKU(this.skuBusqueda);
    
    if (!this.scannerService.validarFormatoSKU(skuLimpio)) {
      this.mostrarError('Formato de SKU inválido');
      return;
    }

    this.loading = true;
    this.error = '';
    this.productoEncontrado = null;

    this.scannerService.buscarProductoPorSKU(skuLimpio).subscribe({
      next: (producto: any) => { // Changed type to any
        this.productoEncontrado = producto;
        this.loading = false;
        this.mostrarExito('Producto encontrado exitosamente');
      },
      error: (error) => {
        console.error('Error buscando producto:', error);
        this.error = 'No se pudo encontrar el producto. Verifica el SKU e inténtalo de nuevo.';
        this.loading = false;
        this.productoEncontrado = null;
      }
    });
  }

  /**
   * Limpia la búsqueda
   */
  limpiarBusqueda() {
    this.skuBusqueda = '';
    this.productoEncontrado = null;
    this.error = '';
    this.cantidad = 1;
  }

  /**
   * Muestra un mensaje de éxito
   */
  mostrarExito(mensaje: string) {
    this.toastMessage = mensaje;
    this.toastColor = 'success';
    this.showToast = true;
    
    // Cerrar automáticamente después de 3 segundos
    setTimeout(() => {
      this.showToast = false;
    }, 3000);
  }

  /**
   * Muestra un mensaje de error
   */
  mostrarError(mensaje: string) {
    this.toastMessage = mensaje;
    this.toastColor = 'danger';
    this.showToast = true;
    
    // Cerrar automáticamente después de 3 segundos
    setTimeout(() => {
      this.showToast = false;
    }, 3000);
  }

  /**
   * Maneja el evento de cierre del toast
   */
  onToastDidDismiss() {
    this.showToast = false;
  }

  /**
   * Incrementa la cantidad del producto
   */
  incrementarCantidad() {
    this.cantidad++;
  }

  /**
   * Decrementa la cantidad del producto
   */
  decrementarCantidad() {
    if (this.cantidad > 1) {
      this.cantidad--;
    }
  }

  /**
   * Abre el scanner de código de barras
   */
  async abrirScanner() {
    try {
      // Verificar si estamos en dispositivo móvil o navegador
      if (this.isMobileDevice()) {
        await this.abrirScannerMobile();
      } else {
        await this.abrirScannerWeb();
      }
    } catch (error) {
      console.error('Error al abrir scanner:', error);
      this.mostrarError('Error al abrir el scanner de código de barras');
    }
  }

  /**
   * Abre el scanner en dispositivos móviles usando el plugin nativo
   */
  async abrirScannerMobile() {
    try {
      console.log('Iniciando scanner móvil con ZXing...');
      
      // Habilitar el scanner
      this.scannerEnabled = true;
      this.scanning = true;
      
      // El scanner se activará automáticamente
      console.log('Scanner habilitado, esperando código...');
      
    } catch (error: any) {
      console.error('Error al habilitar scanner:', error);
      this.mostrarError('Error al abrir el scanner: ' + error.message);
    }
  }

  /**
   * Abre el scanner en navegador web usando la cámara
   */
  async abrirScannerWeb() {
    try {
      // Crear un modal para mostrar la cámara
      const modal = await this.modalController.create({
        component: BarcodeScannerWebComponent,
        componentProps: {},
        backdropDismiss: false
      });

      await modal.present();

      // Escuchar el resultado del scanner
      const { data } = await modal.onWillDismiss();
      if (data && data.result) {
        console.log('Código escaneado en web:', data.result);
        await this.buscarProductoPorCodigoBarras(data.result);
      }
    } catch (error) {
      console.error('Error en scanner web:', error);
      // Fallback a input manual
      const codigoBarras = prompt('Ingresa el código de barras escaneado:');
      if (codigoBarras && codigoBarras.trim()) {
        await this.buscarProductoPorCodigoBarras(codigoBarras.trim());
      }
    }
  }

  /**
   * Busca un producto por código de barras
   */
  async buscarProductoPorCodigoBarras(codigoBarras: string) {
    try {
      this.loading = true;
      this.error = '';
      
      // Aquí implementarías la llamada a la API para buscar por código de barras
      // Por ahora simulamos la búsqueda
      console.log('Buscando producto por código de barras:', codigoBarras);
      
      // Simular delay de búsqueda
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Por ahora, asumimos que el código de barras es el SKU
      // En una implementación real, harías una llamada a la API
      this.skuBusqueda = codigoBarras;
      await this.buscarProducto();
      
    } catch (error) {
      console.error('Error al buscar por código de barras:', error);
      this.mostrarError('Error al buscar el producto por código de barras');
    } finally {
      this.loading = false;
    }
  }

  // Método que se ejecuta cuando se detecta un código
  onCodeResult(resultString: string) {
    console.log('Código detectado:', resultString);
    this.scanning = false;
    this.scannerEnabled = false;
    
    if (resultString) {
      this.buscarProductoPorCodigoBarras(resultString);
    }
  }

  // Método para cancelar el scanner
  cancelarScanner() {
    this.scanning = false;
    this.scannerEnabled = false;
    console.log('Scanner cancelado');
  }

  /**
   * Verifica si estamos en un dispositivo móvil
   */
  private isMobileDevice(): boolean {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  }
}
