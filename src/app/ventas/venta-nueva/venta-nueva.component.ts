import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HeaderComponent } from '../../components/header/header.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ScannerService } from '../../../assets/marcas/services/scanner.service';
import { IonicModule, ModalController } from '@ionic/angular';
import { Router } from '@angular/router';
import { BarcodeScannerWebComponent } from '../../components/barcode-scanner-web/barcode-scanner-web.component';
import { ZXingScannerModule } from '@zxing/ngx-scanner';
import { BarcodeFormat } from '@zxing/library';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { VentasService, Venta, ItemVenta } from '../../services/ventas.service';
import { AuthService, User } from '../../../assets/marcas/services/auth.service';

interface ProductoCarrito {
  id: number;
  sku: string;
  nombre: string;
  marca_nombre?: string;
  tipo_nombre?: string;
  precio_cliente: number;
  cantidad: number;
  subtotal: number;
}

interface Usuario {
  id: number;
  nombre: string;
  rol: string;
  email: string;
}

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
    ZXingScannerModule,
  ],
})
export class VentaNuevaComponent implements OnInit {
  // Campo de búsqueda
  terminoBusqueda: string = '';

  // Productos encontrados
  productosEncontrados: any[] = [];
  productoSeleccionado: any | null = null;

  // Cantidad del producto
  cantidad: number = 1;

  // Estados
  loading: boolean = false;
  error: string = '';
  showToast: boolean = false;
  toastMessage: string = '';
  toastColor: string = 'success';
  ventaCompletada: boolean = false;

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
    BarcodeFormat.UPC_E,
  ];

  // Propiedades para el carrito
  carrito: ProductoCarrito[] = [];
  totalVenta: number = 0;
  vendedor: string = ''; // Se llenará automáticamente con el usuario logueado
  formaPago: string = 'EFECTIVO';
  vuelto: number = 0;
  montoRecibido: number = 0;
  
  // Lista de usuarios disponibles para selección
  usuariosDisponibles: Usuario[] = [];

  constructor(
    private scannerService: ScannerService,
    private modalController: ModalController,
    private ventasService: VentasService,
    private router: Router,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    // Inicializar el carrito desde localStorage si existe
    this.cargarCarrito();
    
    // Cargar usuarios disponibles y seleccionar el usuario logueado
    this.cargarUsuariosYSeleccionarVendedor();
  }

  /**
   * Carga los usuarios disponibles y selecciona automáticamente el usuario logueado
   */
  cargarUsuariosYSeleccionarVendedor() {
    // Obtener el usuario actual del AuthService
    this.authService.currentUser$.subscribe(usuario => {
      if (usuario) {
        // Crear lista de usuarios disponibles (por ahora solo el usuario logueado)
        // En el futuro esto podría venir de una API
        this.usuariosDisponibles = [
          {
            id: usuario.id || 1,
            nombre: usuario.nombre,
            rol: usuario.rol,
            email: usuario.email
          }
        ];
        
        // Seleccionar automáticamente el usuario logueado
        this.vendedor = usuario.nombre;
      }
    });
  }

  /**
   * Busca un producto por SKU o nombre
   */
  buscarProducto() {
    if (!this.terminoBusqueda.trim()) {
      this.mostrarError('Por favor, ingresa un SKU o nombre del producto para buscar');
      return;
    }

    const terminoLimpio = this.terminoBusqueda.trim();

    this.loading = true;
    this.error = '';
    this.productosEncontrados = [];

    this.scannerService.buscarProductoPorSKUoNombre(terminoLimpio).subscribe({
      next: (response: any) => {
        console.log('Respuesta completa:', response);
        
        // Verificar si la respuesta tiene la estructura anidada
        if (response.productos && Array.isArray(response.productos) && response.productos.length > 0) {
          // Si el primer elemento tiene una propiedad 'productos', usar esa
          if (response.productos[0].productos && Array.isArray(response.productos[0].productos)) {
            console.log('Estructura anidada detectada');
            const productosReales = response.productos[0].productos;
            console.log('Productos encontrados:', productosReales.length);
            console.log('Array de productos:', productosReales);
            this.productosEncontrados = productosReales;
            this.loading = false;
            this.mostrarExito(`${productosReales.length} productos encontrados`);
          } else {
            // Estructura normal
            console.log('Productos encontrados:', response.productos.length);
            console.log('Array de productos:', response.productos);
            this.productosEncontrados = response.productos;
            this.loading = false;
            this.mostrarExito(`${response.productos.length} productos encontrados`);
          }
          console.log('productosEncontrados asignado:', this.productosEncontrados);
          this.cdr.detectChanges();
        } else if (response.total && response.productos) {
          // Estructura directa con total
          console.log('Estructura directa con total:', response.total);
          this.productosEncontrados = response.productos;
          this.loading = false;
          this.mostrarExito(`${response.total} productos encontrados`);
          this.cdr.detectChanges();
        } else {
          // Si es un solo producto (búsqueda por SKU exacto)
          console.log('Un solo producto encontrado:', response);
          this.productosEncontrados = [response];
          this.loading = false;
          this.mostrarExito('Producto encontrado exitosamente');
          this.cdr.detectChanges();
        }
      },
      error: (error) => {
        console.error('Error buscando productos:', error);
        this.error = '';
        this.loading = false;
        this.productosEncontrados = [];
        this.mostrarError('No se pudo encontrar los productos. Verifica el SKU o nombre e inténtalo de nuevo.');
      },
    });
  }

  /**
   * Limpia la búsqueda
   */
  limpiarBusqueda() {
    this.terminoBusqueda = '';
    this.productosEncontrados = [];
    this.productoSeleccionado = null;
    this.error = '';
    this.cantidad = 1;
  }

  /**
   * Selecciona un producto de la lista de productos encontrados
   */
  seleccionarProducto(producto: any) {
    this.productoSeleccionado = producto;
    this.cantidad = 1;
    this.mostrarExito(`Producto seleccionado: ${producto.nombre}`);
  }

  /**
   * TrackBy function para mejorar el rendimiento del *ngFor
   */
  trackByProductoId(index: number, producto: any): number {
    return producto.id;
  }

  /**
   * Muestra un mensaje de éxito
   */
  mostrarExito(mensaje: string) {
    this.toastMessage = mensaje;
    this.toastColor = 'success';
    this.showToast = true;
  }

  /**
   * Muestra un mensaje de error
   */
  mostrarError(mensaje: string) {
    console.log('mostrarError llamado con mensaje:', mensaje);
    this.toastMessage = mensaje;
    this.toastColor = 'danger';
    this.showToast = true;
    
    console.log('Estado del toast:', {
      showToast: this.showToast,
      toastMessage: this.toastMessage,
      toastColor: this.toastColor
    });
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
        backdropDismiss: false,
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
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Por ahora, asumimos que el código de barras es el SKU
      // En una implementación real, harías una llamada a la API
      this.terminoBusqueda = codigoBarras;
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
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );
  }

  // Métodos del carrito
  agregarAlCarrito() {
    if (!this.productoSeleccionado) return;

    // Verificar si el producto ya está en el carrito
    const productoExistente = this.carrito.find(
      (p) => p.sku === this.productoSeleccionado.sku
    );

    if (productoExistente) {
      // Actualizar cantidad si ya existe
      productoExistente.cantidad += this.cantidad;
      productoExistente.subtotal =
        productoExistente.precio_cliente * productoExistente.cantidad;
      this.mostrarMensaje('Cantidad actualizada en el carrito', 'success');
    } else {
      // Agregar nuevo producto
      const nuevoProducto: ProductoCarrito = {
        id: Date.now(), // ID temporal
        sku: this.productoSeleccionado.sku,
        nombre: this.productoSeleccionado.nombre,
        marca_nombre: this.productoSeleccionado.marca_nombre,
        tipo_nombre: this.productoSeleccionado.tipo_nombre,
        precio_cliente: this.productoSeleccionado.precio_cliente,
        cantidad: this.cantidad,
        subtotal: this.productoSeleccionado.precio_cliente * this.cantidad,
      };

      this.carrito.push(nuevoProducto);
      this.mostrarMensaje('Producto agregado al carrito', 'success');
    }

    this.calcularTotal();
    this.guardarCarrito();
    this.limpiarBusqueda();
  }

  actualizarCantidadCarrito(producto: ProductoCarrito, nuevaCantidad: number) {
    if (nuevaCantidad <= 0) {
      this.removerDelCarrito(producto.id);
      return;
    }

    producto.cantidad = nuevaCantidad;
    producto.subtotal = producto.precio_cliente * nuevaCantidad;
    this.calcularTotal();
    this.guardarCarrito();
  }

  removerDelCarrito(productoId: number) {
    this.carrito = this.carrito.filter((p) => p.id !== productoId);
    this.calcularTotal();
    this.guardarCarrito();
    this.mostrarMensaje('Producto removido del carrito', 'success');
  }

  calcularTotal() {
    this.totalVenta = this.carrito.reduce(
      (total, producto) => total + producto.subtotal,
      0
    );
  }

  guardarCarrito() {
    localStorage.setItem('carrito_venta', JSON.stringify(this.carrito));
  }

  cargarCarrito() {
    const carritoGuardado = localStorage.getItem('carrito_venta');
    if (carritoGuardado) {
      this.carrito = JSON.parse(carritoGuardado);
      this.calcularTotal();
    }
  }

  limpiarCarrito() {
    this.carrito = [];
    this.totalVenta = 0;
    this.montoRecibido = 0;
    this.vuelto = 0;
    localStorage.removeItem('carrito_venta');
    this.mostrarMensaje('Carrito limpiado', 'success');
  }

  // Métodos para la venta
  calcularVuelto() {
    if (this.montoRecibido >= this.totalVenta) {
      this.vuelto = this.montoRecibido - this.totalVenta;
    } else {
      this.vuelto = 0;
    }
  }

  generarBoleta() {
    if (this.carrito.length === 0) {
      this.mostrarMensaje('El carrito está vacío', 'danger');
      return;
    }

    if (this.montoRecibido < this.totalVenta) {
      this.mostrarMensaje(
        'El monto recibido debe ser mayor o igual al total',
        'danger'
      );
      return;
    }

    // Generar número de boleta (por ahora simulado)
    const numeroBoleta = Math.floor(Math.random() * 90000) + 10000;

    const boleta = {
      numero: numeroBoleta,
      fecha: new Date().toLocaleDateString('es-CL'),
      vendedor: this.vendedor,
      formaPago: this.formaPago,
      productos: this.carrito,
      total: this.totalVenta,
      montoRecibido: this.montoRecibido,
      vuelto: this.vuelto,
    };

    // Preparar datos para enviar al backend
    const ventaBackend: Venta = {
      numero_boleta: numeroBoleta.toString(),
      fecha: new Date().toISOString().slice(0, 19).replace('T', ' '),
      vendedor: this.vendedor,
      forma_pago: this.formaPago,
      total: this.totalVenta,
      monto_recibido: this.montoRecibido,
      vuelto: this.vuelto,
      items: this.carrito.map(producto => ({
        sku: producto.sku,
        descripcion: producto.nombre,
        cantidad: producto.cantidad,
        precio_unitario: producto.precio_cliente
      }))
    };

    // Registrar la venta en el backend
    this.registrarVentaEnBackend(ventaBackend, boleta);
  }

  /**
   * Registra la venta en el backend y maneja el flujo completo
   */
  registrarVentaEnBackend(venta: Venta, boleta: any) {
    this.loading = true;
    
    this.ventasService.registrarVenta(venta).subscribe({
      next: (response) => {
        console.log('Venta registrada en backend:', response);
        this.loading = false;
        
        // Guardar la boleta en localStorage para el historial
        this.guardarBoletaEnHistorial(boleta);

        // Generar e imprimir la boleta
        this.imprimirBoleta(boleta);

        // Marcar venta como completada
        this.ventaCompletada = true;

        // Limpiar el carrito después de la venta
        this.limpiarCarrito();

        this.mostrarMensaje('Venta registrada exitosamente en el sistema y boleta generada', 'success');
        
        // Redirigir al dashboard después de un breve delay para que se vea el mensaje
        setTimeout(() => {
          this.router.navigate(['/dashboard']);
        }, 2000);
      },
      error: (error) => {
        console.error('Error al registrar venta en backend:', error);
        this.loading = false;
        
        // Aunque falle el backend, seguimos con el flujo local
        this.mostrarMensaje('Error al registrar la venta en el sistema, pero se generará la boleta localmente', 'warning');
        
        // Guardar la boleta en localStorage para el historial
        this.guardarBoletaEnHistorial(boleta);

        // Generar e imprimir la boleta
        this.imprimirBoleta(boleta);

        // Marcar venta como completada
        this.ventaCompletada = true;

        // Limpiar el carrito después de la venta
        this.limpiarCarrito();

        this.mostrarMensaje('Venta realizada localmente', 'success');
        
        // Redirigir al dashboard después de un breve delay para que se vea el mensaje
        setTimeout(() => {
          this.router.navigate(['/dashboard']);
        }, 2000);
      }
    });
  }

  guardarBoletaEnHistorial(boleta: any) {
    const historial = JSON.parse(
      localStorage.getItem('historial_ventas') || '[]'
    );
    historial.push(boleta);
    localStorage.setItem('historial_ventas', JSON.stringify(historial));
  }

  imprimirBoleta(boleta: any) {
    // Crear el contenido HTML de la boleta
    const contenidoBoleta = this.generarHTMLBoleta(boleta);

    // Crear una nueva ventana para imprimir
    const ventanaImpresion = window.open('', '_blank');
    if (ventanaImpresion) {
      ventanaImpresion.document.write(contenidoBoleta);
      ventanaImpresion.document.close();

      // Esperar a que se cargue el contenido y luego imprimir
      setTimeout(() => {
        ventanaImpresion.print();
        ventanaImpresion.close();
      }, 500);
    }
  }

  generarHTMLBoleta(boleta: any): string {
    const fecha = new Date().toLocaleDateString('es-CL');
    const hora = new Date().toLocaleTimeString('es-CL', {
      hour: '2-digit',
      minute: '2-digit',
    });

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Boleta ${boleta.numero}</title>
        <style>
          body {
            font-family: 'Courier New', monospace;
            font-size: 12px;
            margin: 0;
            padding: 20px;
            background: white;
          }
          .boleta {
            max-width: 300px;
            margin: 0 auto;
            border: 1px solid #000;
            padding: 15px 8px;
          }
          .header {
            text-align: center;
            border-bottom: 1px solid #000;
          }
          .logo {
            font-size: 18px;
            font-weight: bold;
            margin-bottom: 5px;
          }
          .rut {
            font-size: 10px;
            margin-bottom: 5px;
          }
          .numero-boleta {
            font-size: 16px;
            font-weight: bold;
            margin-bottom: 5px;
          }
          .empresa {
            font-weight: 900;
            margin-bottom: 5px;
          }
          .detalles {
            margin-bottom: 15px;
          }
          .detalle {
            margin-bottom: 3px;
            font-size: 10px;
            font-weight: 600;
          }
          .productos {
            border-top: 1px solid #000;
            border-bottom: 1px solid #000;
            padding: 10px 0;
            margin: 15px 0;
          }
          .producto {
            margin-bottom: 8px;
            font-size: 10px;
            font-weight: 600;
          }
          .producto-header {
            display: flex;
            justify-content: space-between;
            margin-bottom: 3px;
          }
          .producto-nombre {
            font-weight: 900;
          }
          .producto-sku {
            font-size: 9px;
            color: #666;
            margin-bottom: 3px;
          }
          .producto-precio {
            display: flex;
            justify-content: space-between;
            font-size: 9px;
          }
          .totales {
            text-align: right;
            margin-top: 15px;
          }
          .total {
            font-weight: 900;
            font-size: 14px;
            margin-bottom: 5px;
          }
          .footer {
            text-align: center;
            margin-top: 20px;
            font-size: 10px;
          }
          .no-comercial {
            border: 2px solid #000;
            padding: 8px;
            text-align: center;
            margin: 15px 0;
            font-weight: 900;
          }
          @media print {
            body { margin: 0; }
            .boleta { border: none; }
          }
        </style>
      </head>
      <body>
        <div class="boleta">
          <div class="header">
            <div class="logo"><svg version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px"
	 width="100%" viewBox="0 0 1024 1024" enable-background="new 0 0 1024 1024" xml:space="preserve">
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M318.681274,377.278961 
	C351.161804,403.391388 371.190643,436.257690 377.529053,477.460388 
	C390.005890,558.565491 338.113525,636.322388 258.790100,654.749695 
	C193.496613,669.917786 125.673988,641.056091 91.297226,583.420227 
	C79.202347,563.142029 72.220970,541.271179 69.470894,517.740662 
	C61.280685,447.662506 103.578552,376.640350 171.346466,353.320496 
	C185.572296,348.425171 200.205627,346.102753 215.295425,345.475922 
	C244.360931,344.268494 271.774017,349.757050 297.508972,363.427429 
	C304.888580,367.347504 311.820801,371.924011 318.681274,377.278961 
M253.348404,448.229675 
	C253.427582,453.882233 255.171387,456.021484 260.038300,455.382233 
	C264.483429,454.798370 262.526276,450.912811 262.559479,448.519135 
	C262.751282,434.690338 262.662048,420.857574 262.658203,407.026154 
	C262.654266,392.871918 255.300293,385.257660 241.286133,385.226807 
	C211.623749,385.161499 181.961014,385.187073 152.298569,385.251007 
	C139.833664,385.277863 132.333969,392.795746 132.331024,405.141052 
	C132.315903,468.298981 132.316208,531.456909 132.333893,594.614868 
	C132.337463,607.363342 140.503418,615.629028 153.161591,615.645630 
	C182.824112,615.684631 212.486725,615.682068 242.149246,615.642822 
	C254.192871,615.626892 262.491455,607.370544 262.625153,595.226807 
	C262.738922,584.896118 262.670471,574.563232 262.635712,564.231445 
	C262.627533,561.798523 263.193268,558.959229 259.108215,559.150452 
	C255.512039,559.318787 252.828522,560.067322 253.316040,564.572144 
	C253.529907,566.548401 253.207199,568.579285 253.373123,570.564941 
	C253.734207,574.886658 251.897583,576.419434 247.556259,576.404297 
	C214.394592,576.288818 181.232040,576.283630 148.070541,576.423462 
	C143.403717,576.443176 141.565002,575.027039 141.577072,570.145020 
	C141.701492,519.818909 141.687073,469.492371 141.593674,419.166168 
	C141.586136,415.106750 142.872513,413.576599 147.046707,413.591309 
	C180.708252,413.709839 214.370590,413.715637 248.032135,413.600159 
	C252.321259,413.585449 253.474396,415.356781 253.400742,419.299316 
	C253.226440,428.628052 253.347122,437.962341 253.348404,448.229675 
M270.281525,547.201660 
	C273.806854,548.487976 275.780243,545.687500 278.172760,544.124695 
	C281.514282,541.941956 283.275818,539.455383 279.741974,535.768616 
	C277.466858,533.395081 277.480499,530.843262 280.070892,528.393616 
	C281.124786,527.396912 281.915070,525.981995 282.455688,524.611572 
	C283.530365,521.887085 285.529175,521.459229 288.087769,521.751099 
	C294.396698,522.471008 295.212128,521.706665 295.648651,515.189209 
	C295.938263,510.864960 296.170776,506.619751 289.991241,506.636566 
	C286.492767,506.646088 285.653015,504.333374 285.148346,501.501068 
	C284.829285,499.710571 284.368500,497.904053 283.666687,496.232635 
	C282.599579,493.691223 282.879395,491.611267 285.366211,490.270355 
	C290.584869,487.456329 289.130066,484.054810 286.309235,480.561157 
	C284.976807,478.910919 284.078003,476.820251 281.433228,475.640808 
	C276.806152,480.784393 271.624146,480.715424 265.966034,476.595795 
	C263.870941,475.070435 262.231354,474.087311 263.290466,471.143799 
	C264.252930,468.468964 262.782410,466.838989 260.444794,465.555756 
	C258.287262,464.371368 255.932907,464.525024 253.690460,463.984772 
	C249.980728,463.090973 248.172195,464.604065 248.375229,468.302307 
	C248.549988,471.485443 246.923325,472.754791 244.088135,473.311035 
	C242.306686,473.660583 240.512650,474.184906 238.869751,474.945221 
	C236.452332,476.063995 234.989166,475.488342 233.455780,473.297638 
	C229.684311,467.909576 229.456314,468.103668 224.150818,471.494995 
	C220.226700,474.003326 218.375717,476.546143 221.223328,481.163116 
	C224.283493,486.124695 219.226227,488.966003 217.556763,492.658844 
	C216.595718,494.784637 214.500931,494.637512 212.760971,494.035553 
	C208.827271,492.674591 206.397858,493.421143 205.531723,497.898773 
	C204.256119,504.493225 205.301270,507.386505 209.742981,508.710907 
	C211.560196,509.252716 213.776733,509.219604 214.291550,511.849243 
	C214.832581,514.612671 215.623032,517.326355 216.257874,520.072571 
	C216.654526,521.788391 216.360428,523.162292 214.918686,524.527527 
	C209.516144,529.643188 209.631073,530.045959 214.235947,536.664124 
	C216.221008,539.517090 218.165756,540.632812 221.027679,537.867554 
	C223.845657,535.144836 226.708450,534.801514 229.743195,537.675110 
	C230.684189,538.566162 231.925232,539.305420 233.160919,539.689575 
	C236.976761,540.875977 238.031067,543.505005 237.129761,547.049744 
	C236.069885,551.218079 239.092682,552.485596 241.777481,552.375916 
	C245.156815,552.237854 250.056915,555.589661 251.699432,549.308411 
	C252.187698,547.441223 252.149139,545.196106 254.118347,544.067261 
	C259.594788,540.927917 265.799377,542.021912 270.281525,547.201660 
M339.647430,532.500061 
	C339.649292,504.509155 339.656952,476.518280 339.649597,448.527374 
	C339.647217,439.503601 335.600586,435.283569 326.597900,435.406799 
	C314.779907,435.568512 302.965881,436.017761 291.150055,436.339996 
	C286.160400,436.476074 281.171265,436.547638 276.180878,436.756012 
	C269.690979,437.027008 271.608032,441.456573 271.353760,444.931427 
	C271.039398,449.227020 274.184052,448.762482 276.785889,448.617340 
	C292.424255,447.744873 308.074402,447.681549 323.729889,447.566498 
	C328.111572,447.534332 329.450073,448.848083 329.430054,453.244873 
	C329.274750,487.399628 329.278137,521.555725 329.427460,555.710510 
	C329.446808,560.137451 327.953491,561.396606 323.647919,561.427612 
	C307.830780,561.541626 292.017365,562.161316 276.200195,562.278870 
	C271.484253,562.313965 271.345276,564.822632 271.273010,568.350403 
	C271.198425,571.990967 271.941467,573.783081 276.203766,573.737793 
	C295.361969,573.533997 314.524078,573.575867 333.683563,573.707031 
	C337.866180,573.735657 339.776917,572.440369 339.706665,567.987854 
	C339.525360,556.494507 339.646698,544.996338 339.647430,532.500061 
M317.372375,582.138611 
	C303.878113,582.218018 290.379456,582.524109 276.891724,582.264709 
	C271.526581,582.161560 271.064362,584.784241 270.926239,589.013733 
	C270.783508,593.383606 272.256714,594.684570 276.637756,594.765198 
	C294.971588,595.102905 313.269653,593.093445 331.570587,593.856628 
	C338.246521,594.135010 342.111359,591.519470 345.258423,586.338989 
	C347.373810,582.856873 346.859039,581.492615 342.787811,581.415527 
	C334.630615,581.261047 326.464386,581.136047 317.372375,582.138611 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M638.478271,492.771301 
	C619.211670,483.451782 609.608398,462.661835 615.026855,442.575897 
	C620.338318,422.886414 639.047546,410.088409 660.174133,411.692963 
	C679.648315,413.172028 696.016968,429.914856 698.566589,448.445221 
	C702.867981,479.707184 670.490112,506.334808 638.478271,492.771301 
M634.710144,443.309662 
	C633.090393,448.559845 631.866089,453.678955 633.155701,459.392120 
	C635.887390,471.494141 644.263000,479.641205 655.776062,479.520203 
	C667.146545,479.400726 676.341736,472.847290 679.214600,460.306396 
	C682.187317,447.330109 675.715149,434.405457 664.037659,430.124512 
	C652.365112,425.845459 641.260742,430.633942 634.710144,443.309662 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M549.972656,473.188263 
	C552.677185,480.331055 555.218994,487.119629 558.064697,494.719818 
	C551.687927,495.396912 546.117493,495.333099 540.576965,494.731598 
	C537.979492,494.449585 537.608093,491.806763 536.851746,489.855225 
	C531.961182,477.236450 535.112854,479.668945 521.513977,479.429718 
	C516.188477,479.335999 510.853882,479.555969 505.535370,479.339325 
	C502.220062,479.204224 500.436096,480.336182 499.240143,483.546814 
	C494.861786,495.300537 494.756226,495.261169 482.104340,495.110870 
	C476.578644,495.045197 475.957062,494.335175 477.830139,489.434601 
	C486.911285,465.675415 496.142822,441.973267 505.102661,418.168671 
	C506.473206,414.527435 508.444641,413.165070 512.114807,413.601013 
	C513.592163,413.776459 515.108765,413.594238 516.605957,413.633270 
	C529.128052,413.959534 526.244080,411.481934 530.952332,423.453125 
	C537.401001,439.849396 543.538879,456.367920 549.972656,473.188263 
M511.828949,449.176392 
	C510.157074,454.009674 508.485168,458.842957 506.785034,463.757812 
	C513.596313,463.757812 520.004211,463.757812 527.339722,463.757812 
	C523.896057,454.107452 520.680786,445.097168 517.013428,434.819794 
	C515.035583,440.340820 513.582275,444.397583 511.828949,449.176392 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M787.691406,418.264099 
	C787.288147,414.260712 788.818481,413.363434 792.330811,413.416656 
	C807.812073,413.651306 823.300598,413.693024 838.781250,413.458160 
	C842.373779,413.403656 843.474915,414.337555 843.392090,417.824951 
	C843.034790,432.865875 845.398499,430.101349 831.196106,430.359558 
	C824.371094,430.483612 817.538513,430.530853 810.716614,430.344238 
	C807.183899,430.247589 806.054199,431.672302 806.094604,435.049896 
	C806.244629,447.577850 805.047546,445.883240 816.520569,446.005585 
	C822.514343,446.069519 828.510315,446.062866 834.503723,445.978271 
	C837.670959,445.933563 839.460571,446.812134 839.389893,450.495789 
	C839.115173,464.818420 840.977600,462.099731 828.041809,462.356750 
	C822.215881,462.472504 816.383240,462.504883 810.559204,462.356628 
	C807.369446,462.275421 806.054260,463.428833 806.105652,466.692505 
	C806.334717,481.244019 804.583801,478.658234 817.754944,478.820557 
	C824.913940,478.908783 832.077026,478.928528 839.234192,478.781555 
	C842.414551,478.716248 843.890320,479.957306 843.835449,483.113892 
	C843.783569,486.101990 843.765503,489.090851 843.756836,492.079437 
	C843.750244,494.339691 842.700623,495.368042 840.386353,495.361603 
	C824.068298,495.316345 807.750122,495.308563 791.431946,495.323425 
	C787.703674,495.326843 787.737976,492.765594 787.735291,490.164825 
	C787.724976,480.007385 787.708435,469.849976 787.702454,459.692535 
	C787.694458,446.038239 787.694153,432.383942 787.691406,418.264099 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M474.574219,460.579651 
	C466.936401,468.025635 457.597382,469.173096 447.963745,469.292053 
	C436.919434,469.428467 438.475433,468.277252 438.355103,478.895569 
	C438.309814,482.893402 438.214142,486.896851 438.369995,490.888794 
	C438.497772,494.160553 437.069122,495.150360 433.923859,495.259399 
	C420.628632,495.720154 420.634613,495.800995 420.637939,482.531799 
	C420.643250,461.540802 420.752014,440.548798 420.559601,419.559570 
	C420.518799,415.108673 421.651489,413.358612 426.388824,413.536499 
	C435.538788,413.880096 444.710541,413.640289 453.873260,413.648224 
	C465.200073,413.658081 474.765533,417.329742 479.531647,428.261902 
	C484.499725,439.657349 483.471863,450.674255 474.574219,460.579651 
M451.111755,429.388672 
	C450.614136,429.388000 450.116486,429.387024 449.618866,429.386780 
	C438.338318,429.380737 438.338318,429.380737 438.344818,440.695984 
	C438.351837,452.951416 438.351837,452.951416 450.906036,452.679504 
	C458.615204,452.512543 463.350250,448.132294 463.604431,440.932556 
	C463.839508,434.273499 459.703522,430.160889 451.111755,429.388672 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M741.045288,429.958160 
	C728.276855,435.133606 723.290527,443.534973 724.324707,457.700439 
	C725.059265,467.761536 733.176147,476.783905 743.697266,479.154388 
	C749.923340,480.557159 755.560242,478.758514 760.831421,475.612427 
	C763.094177,474.261810 765.126099,472.524506 767.377380,470.879303 
	C771.161987,473.193970 774.051636,476.430176 777.338989,479.183533 
	C779.866760,481.300751 779.204468,482.954834 777.115540,484.874695 
	C770.421631,491.026855 762.560669,494.909241 753.641418,496.189697 
	C731.249390,499.404327 712.176758,486.707916 706.250427,464.955444 
	C701.427429,447.252869 708.670410,428.392151 724.134766,418.384430 
	C739.417419,408.494324 760.079346,409.532104 774.059448,420.892120 
	C779.234924,425.097595 779.208130,425.686829 774.574158,430.477081 
	C772.395569,432.729034 770.498474,435.253265 768.340637,437.812134 
	C759.855408,430.839874 751.586975,426.725616 741.045288,429.958160 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M599.981689,522.957275 
	C610.058289,532.686462 613.716003,544.088501 609.913025,557.262817 
	C606.519348,569.019226 598.571289,576.572693 586.629211,579.678589 
	C568.950195,584.276611 551.437927,573.421814 547.086792,555.213867 
	C542.903992,537.710144 554.122864,519.265930 571.543030,516.060486 
	C581.647583,514.201172 591.467407,515.673828 599.981689,522.957275 
M594.975769,538.682983 
	C592.963562,534.176758 589.471313,531.233398 584.977966,529.455078 
	C578.359009,526.835388 570.706543,528.706299 565.816650,534.026367 
	C560.481384,539.830994 559.065430,549.325012 562.592346,556.816345 
	C565.659790,563.331665 570.678833,567.400024 578.071472,567.580139 
	C585.522034,567.761658 591.196716,564.504944 594.651123,557.754761 
	C597.727478,551.743469 597.335938,545.583923 594.975769,538.682983 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M572.000183,413.645660 
	C584.332153,413.646118 596.166687,413.786835 607.994751,413.571381 
	C612.128418,413.496094 613.522095,414.872803 613.417053,419.007111 
	C613.104065,431.326263 614.545349,429.228271 603.034973,429.361084 
	C590.350952,429.507477 590.348083,429.407837 590.346741,441.912903 
	C590.344971,457.744446 590.194153,473.578400 590.440857,489.406097 
	C590.513306,494.051971 588.961121,495.416107 584.429504,495.357147 
	C572.654236,495.203857 572.652161,495.386292 572.652100,483.802155 
	C572.652039,467.470673 572.544434,451.137970 572.725647,434.808502 
	C572.771484,430.675110 571.436157,429.098999 567.265930,429.329010 
	C562.448486,429.594727 557.602295,429.288696 552.771912,429.388794 
	C549.794617,429.450470 548.537415,428.230804 548.646606,425.235443 
	C548.778809,421.608429 548.678040,417.972961 548.678040,413.645874 
	C556.613342,413.645874 564.056824,413.645874 572.000183,413.645660 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M435.292908,557.541687 
	C441.867493,566.806458 451.432556,569.881653 461.282532,566.505310 
	C465.648407,565.008728 466.025085,561.867432 465.564087,558.168457 
	C465.075958,554.251831 461.901978,555.751892 459.674072,555.405334 
	C459.023499,555.304138 458.344147,555.389587 457.677979,555.386536 
	C451.037567,555.356506 448.792236,552.118408 450.777863,545.704041 
	C451.385986,543.739624 452.791077,543.700989 454.281830,543.693237 
	C460.776428,543.659485 467.271637,543.716858 473.765961,543.662842 
	C476.289154,543.641907 477.361694,544.729431 477.339203,547.262695 
	C477.275696,554.423279 477.297913,561.584900 477.338013,568.745850 
	C477.349274,570.762451 476.454254,572.182739 474.959320,573.438049 
	C460.553314,585.534485 434.608704,582.030640 424.324860,566.359680 
	C417.039734,555.258362 416.466461,543.347839 422.739136,531.799377 
	C428.675079,520.870789 438.432373,515.555054 451.078064,515.520691 
	C459.332092,515.498230 466.845306,517.309204 473.575409,522.247314 
	C476.716400,524.551941 477.258942,526.336792 473.950348,529.173950 
	C470.369476,532.244690 467.595459,533.824890 462.724335,530.834167 
	C455.092804,526.148743 445.037964,527.648254 438.978088,533.174622 
	C432.996490,538.629578 431.443970,548.309998 435.292908,557.541687 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M527.799438,554.379395 
	C526.050781,556.622620 527.879578,557.950562 528.694336,559.444092 
	C532.088684,565.666443 535.550964,571.851807 539.218506,578.465881 
	C534.256165,579.968811 530.133545,579.305420 526.072327,579.194946 
	C524.150818,579.142639 523.493469,577.289062 522.653870,575.874390 
	C519.679810,570.863403 516.566711,565.925415 513.824402,560.789978 
	C512.199707,557.747437 509.912018,556.953918 506.829376,557.471497 
	C503.221985,558.077148 504.493591,560.981873 504.395721,563.063232 
	C504.215942,566.887207 504.155243,570.734192 504.364624,574.554016 
	C504.571320,578.325012 502.926239,579.724548 499.346863,579.360291 
	C498.522797,579.276367 497.668671,579.259583 496.851349,579.374634 
	C492.109039,580.042664 490.503418,578.159302 490.577148,573.285095 
	C490.834137,556.295288 490.787689,539.297485 490.575531,522.306274 
	C490.521881,518.008362 491.703583,516.345459 496.194000,516.554749 
	C503.175995,516.880127 510.184906,516.599365 517.182129,516.631287 
	C527.146606,516.676819 534.139526,521.256348 537.021790,529.555115 
	C540.047729,538.267883 537.611694,546.474548 530.107666,552.771423 
	C529.472717,553.304260 528.746643,553.728455 527.799438,554.379395 
M520.777954,530.638184 
	C517.991211,528.369202 514.689819,528.344910 511.332886,528.375793 
	C504.358948,528.439941 504.282990,528.403442 504.367981,535.510437 
	C504.485931,545.373169 502.521179,544.792480 514.213196,544.782166 
	C517.704651,544.779053 520.896912,544.297485 522.685242,540.828003 
	C524.495300,537.316528 523.807556,534.100403 520.777954,530.638184 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M875.000488,495.365479 
	C869.668152,495.357025 864.834473,495.277466 860.003784,495.365845 
	C857.167175,495.417725 855.671265,494.472198 855.676819,491.376160 
	C855.721375,466.547363 855.712280,441.718414 855.668762,416.889587 
	C855.664429,414.409363 856.652710,413.137817 859.143555,413.083557 
	C859.643127,413.072662 860.142700,413.035980 860.642090,413.039368 
	C876.045044,413.143616 873.158813,411.481476 873.309204,425.142151 
	C873.481567,440.804199 873.528992,456.472870 873.243835,472.131622 
	C873.153992,477.066925 874.403870,479.015656 879.627136,478.738708 
	C887.270630,478.333466 894.953796,478.736755 902.616638,478.603424 
	C905.867371,478.546875 907.520813,479.386993 907.425598,483.057770 
	C907.041565,497.848450 909.430969,495.064636 895.496521,495.333252 
	C888.833435,495.461700 882.165894,495.361511 875.000488,495.365479 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M917.650635,439.999908 
	C917.651428,432.508850 917.909424,425.505066 917.563354,418.531250 
	C917.331726,413.862122 919.328430,412.622559 923.455078,413.169739 
	C924.935303,413.365997 926.443054,413.476929 927.934448,413.446198 
	C935.343689,413.293579 935.346680,413.272369 935.347839,420.831970 
	C935.350586,438.309540 935.459229,455.788269 935.269775,473.263763 
	C935.224976,477.388916 936.504395,478.851654 940.658691,478.712585 
	C948.140320,478.462067 955.637695,478.725403 963.126953,478.637817 
	C965.988586,478.604401 967.410645,479.502808 967.364441,482.618561 
	C967.131409,498.358521 969.233398,495.068298 955.432495,495.314270 
	C944.616455,495.507019 933.791016,495.195526 922.976501,495.425476 
	C918.784546,495.514618 917.539673,493.995178 917.581299,489.935760 
	C917.750366,473.458649 917.651062,456.978790 917.650635,439.999908 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M636.634827,562.229492 
	C640.527100,566.914795 645.031006,568.679077 650.593079,566.660522 
	C656.198914,564.626038 658.456726,560.100952 658.570984,554.583984 
	C658.784790,544.265320 658.638733,533.939392 658.652954,523.616455 
	C658.662598,516.638672 658.670654,516.637451 665.858826,516.654236 
	C666.857666,516.656616 667.859009,516.729980 668.854797,516.680847 
	C671.441101,516.553101 672.378967,517.852722 672.367065,520.319763 
	C672.304138,533.305786 672.712402,546.310120 672.145935,559.272583 
	C671.709839,569.252563 663.823486,577.582825 653.111633,579.723816 
	C637.525085,582.839111 625.018188,576.834351 621.199280,561.278381 
	C620.769836,559.529053 620.690613,557.660461 620.683167,555.846252 
	C620.638855,545.024048 620.655640,534.201477 620.667297,523.379028 
	C620.674561,516.669495 620.686829,516.667419 627.627380,516.635437 
	C629.595215,516.626404 631.563110,516.633972 634.340576,516.633972 
	C634.340576,520.151978 634.339722,523.247192 634.340820,526.342468 
	C634.343933,535.166931 634.401794,543.991882 634.323364,552.815613 
	C634.294617,556.055176 634.787231,559.099487 636.634827,562.229492 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M728.069214,526.217957 
	C737.461914,544.390381 722.926636,559.499634 707.544373,558.546936 
	C696.043274,557.834595 697.462036,557.254395 697.352234,568.480408 
	C697.340881,569.645752 697.351379,570.811401 697.348938,571.976868 
	C697.333618,579.411072 697.317993,579.104431 690.067078,579.467163 
	C684.882324,579.726562 683.555603,577.772339 683.629517,572.848633 
	C683.879517,556.202698 683.852051,539.548584 683.617554,522.902039 
	C683.552429,518.274963 684.688354,516.274841 689.698181,516.552979 
	C696.669617,516.940186 703.679138,516.596619 710.671204,516.670227 
	C717.979919,516.747131 723.896362,519.539368 728.069214,526.217957 
M702.694092,528.392700 
	C696.864746,527.540161 697.309326,531.453247 697.324219,535.270691 
	C697.369507,546.877319 697.900513,547.345886 709.253113,545.918457 
	C713.770020,545.350525 716.041321,542.676697 716.553894,538.460999 
	C717.064087,534.265991 715.457520,531.052490 711.407166,529.245178 
	C708.862244,528.109558 706.207275,528.469055 702.694092,528.392700 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M891.869629,605.665344 
	C898.564209,606.769653 901.849670,610.202454 902.294067,616.115723 
	C902.735291,621.986816 899.686707,626.790100 894.439880,628.490173 
	C889.618286,630.052612 884.641174,628.217896 881.979004,623.896973 
	C876.964478,615.757812 882.013977,606.023987 891.869629,605.665344 
M888.476868,610.801331 
	C887.161804,611.620667 886.215576,612.807678 885.793640,614.242065 
	C884.734741,617.841431 885.186707,621.098938 888.450256,623.488403 
	C890.946350,625.316040 893.313965,624.482788 895.086731,622.563049 
	C897.687927,619.746277 898.000183,616.381409 896.034180,613.005676 
	C894.471558,610.322266 891.977478,609.899475 888.476868,610.801331 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M778.046753,605.668274 
	C784.776978,606.357483 788.502625,609.686646 789.268250,615.314514 
	C790.063293,621.158569 787.341553,626.240845 782.329651,628.270935 
	C777.569458,630.199097 772.654053,628.792175 769.533630,624.664307 
	C764.528687,618.043701 767.959961,605.460266 778.046753,605.668274 
M784.527039,616.738647 
	C783.543518,612.583801 781.472107,609.420166 776.668396,610.544312 
	C772.698242,611.473511 772.018616,614.917236 772.447327,618.452820 
	C772.845215,621.734070 774.766785,624.367126 778.093201,624.385681 
	C782.217896,624.408691 783.915344,621.211182 784.527039,616.738647 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M910.990356,606.420105 
	C914.104431,610.352722 916.898499,614.035400 919.692505,617.718079 
	C920.035461,617.655945 920.378479,617.593872 920.721436,617.531738 
	C920.721436,614.623047 920.693726,611.713989 920.733459,608.805847 
	C920.752319,607.422546 920.960266,606.071899 922.786560,605.969360 
	C924.865784,605.852478 925.285522,607.230469 925.294189,608.878601 
	C925.321411,614.042542 925.358765,619.207214 925.297058,624.370483 
	C925.280334,625.768921 925.725098,627.560059 923.697266,628.097351 
	C921.998047,628.547485 920.901917,627.605896 919.929993,626.307190 
	C917.370911,622.887390 914.743896,619.518372 911.253601,614.968689 
	C911.253601,619.493774 911.279846,622.615784 911.240906,625.736938 
	C911.225037,627.007263 910.769714,628.034851 909.264404,628.112488 
	C907.593872,628.198669 906.777405,627.296143 906.767029,625.719910 
	C906.728638,619.891113 906.674194,614.061035 906.765442,608.233582 
	C906.809021,605.452515 908.709839,605.619934 910.990356,606.420105 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M652.171143,617.423645 
	C652.515564,614.457458 652.602966,611.643188 652.723877,608.830322 
	C652.783020,607.453857 652.952576,606.094971 654.774170,605.998047 
	C656.446655,605.909058 657.229980,606.840271 657.237549,608.414124 
	C657.265381,614.225952 657.270996,620.038147 657.236816,625.849854 
	C657.230835,626.861877 656.952820,627.847107 655.716614,628.102905 
	C654.053284,628.447144 652.837952,627.783875 651.852051,626.469666 
	C649.370117,623.161316 646.856689,619.876526 643.292236,615.181213 
	C643.292236,619.386414 643.327332,622.189087 643.278198,624.990295 
	C643.251587,626.511230 643.178040,628.106934 641.004517,628.095032 
	C638.857483,628.083252 638.723694,626.505554 638.711609,624.978088 
	C638.669739,619.663574 638.666748,614.348389 638.708618,609.033936 
	C638.717468,607.917786 638.593872,606.589417 640.011719,606.094971 
	C641.696594,605.507263 642.790527,606.404785 643.849731,607.624939 
	C646.653076,610.854309 648.328186,614.998413 652.171143,617.423645 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M713.649780,623.269653 
	C709.688049,628.977417 704.815979,630.639343 699.877991,628.242188 
	C694.786133,625.770325 692.274658,619.164978 694.193176,613.291016 
	C695.995544,607.772583 700.468567,604.922852 706.039795,605.743591 
	C713.271423,606.808838 716.530212,613.982666 713.649780,623.269653 
M708.183777,622.483276 
	C709.580627,621.066162 709.755005,619.265747 709.779663,617.415100 
	C709.845520,612.471863 706.425415,609.270020 702.494568,610.599243 
	C699.073425,611.756165 697.538147,616.708496 699.343018,620.765198 
	C701.094543,624.701965 703.384399,625.316895 708.183777,622.483276 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M545.736206,625.019775 
	C542.998108,621.107849 543.142395,617.045410 544.064148,613.160706 
	C545.465698,607.254089 551.616699,604.239075 557.431824,606.181641 
	C563.506958,608.211060 566.417114,615.690857 563.857727,622.367371 
	C561.363464,628.874023 552.020691,632.442932 545.736206,625.019775 
M559.522949,615.109680 
	C558.649902,612.376648 557.137695,610.365601 553.955933,610.391296 
	C551.526062,610.410828 549.968811,611.709900 549.075317,613.914429 
	C547.785706,617.096130 548.065796,620.098511 550.315430,622.722229 
	C551.689453,624.324768 553.533691,625.221313 555.624390,624.194519 
	C558.618835,622.723816 559.803955,620.127502 559.644592,616.859375 
	C559.628479,616.529358 559.621521,616.198975 559.522949,615.109680 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M473.625977,618.958130 
	C472.106049,622.514221 476.092255,624.449524 475.480621,627.735352 
	C468.701355,630.548584 469.871643,621.609558 465.600006,620.736633 
	C463.517914,622.053406 464.622131,624.103088 464.280334,625.755432 
	C464.024750,626.991150 463.715057,628.028748 462.236389,628.108948 
	C460.546722,628.200745 459.786682,627.219055 459.777588,625.685303 
	C459.743256,619.879150 459.734192,614.072021 459.827728,608.267029 
	C459.839020,607.565491 460.364014,606.643799 460.941467,606.220642 
	C463.079590,604.654175 472.226166,605.836731 474.225189,608.028870 
	C477.510132,611.630981 476.849976,615.241211 473.625977,618.958130 
M464.775055,614.708313 
	C465.624603,615.783997 466.826355,615.656067 467.981110,615.610840 
	C469.643463,615.545715 471.099396,614.852539 471.118805,613.082275 
	C471.141846,610.976807 469.453156,610.496643 467.649109,610.367737 
	C464.901733,610.171326 464.081512,611.566467 464.775055,614.708313 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M762.328491,628.155457 
	C759.243835,628.717102 758.228394,626.836365 757.071716,624.903137 
	C756.126831,623.323914 755.862854,620.944641 753.233032,620.853088 
	C751.744751,622.213440 752.499207,624.002258 752.270264,625.568359 
	C752.057800,627.021484 751.671875,628.173889 749.895325,628.108582 
	C748.094543,628.042358 747.735474,626.750244 747.721558,625.361572 
	C747.666443,619.875916 747.669006,614.389465 747.689026,608.903503 
	C747.692627,607.914673 747.799561,606.889526 748.701050,606.213257 
	C750.735657,604.686951 759.970703,605.863342 762.003723,608.067810 
	C764.954041,611.266907 764.875244,614.691528 761.999817,617.861023 
	C760.472656,619.544312 760.746216,620.951294 761.564636,622.806641 
	C762.277527,624.422607 764.395081,625.893555 762.328491,628.155457 
M756.813232,610.561218 
	C755.098755,610.429016 753.080566,609.644592 752.477600,612.223938 
	C752.220947,613.321899 752.173523,614.638000 753.392273,615.243042 
	C754.751343,615.917603 756.321045,615.977417 757.543152,614.996460 
	C759.152893,613.704224 758.936401,612.226257 756.813232,610.561218 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M597.465210,627.518188 
	C596.235474,621.047729 596.851990,614.888428 596.733521,608.745117 
	C596.727173,608.415771 596.706360,607.850525 596.855225,607.788818 
	C600.606628,606.235657 602.361755,601.097046 605.971313,600.788330 
	C610.422668,600.407593 606.514221,603.547607 606.592651,605.425171 
	C607.457458,605.569275 608.386658,605.715637 609.312561,605.880371 
	C610.438477,606.080750 611.083191,606.731140 611.096619,607.904602 
	C611.112610,609.308289 610.356628,610.087402 609.003113,610.192749 
	C607.345703,610.321655 605.677612,610.308838 604.018555,610.421875 
	C602.489807,610.526001 601.467102,611.264465 601.577576,612.931824 
	C601.676147,614.418457 602.841431,614.634644 604.047302,614.879456 
	C606.299805,615.336609 610.256287,613.835144 610.306030,617.045044 
	C610.369080,621.108215 606.197754,618.738647 603.954712,619.358765 
	C602.468018,619.769714 601.516235,620.351257 601.486084,621.950867 
	C601.455994,623.546204 602.286682,624.460022 603.866821,624.560547 
	C605.526428,624.666138 607.193481,624.649597 608.856384,624.710449 
	C610.090393,624.755615 611.300842,624.984436 611.248657,626.568909 
	C611.196533,628.150146 609.917419,628.332642 608.726257,628.312439 
	C605.081299,628.250488 601.406799,628.831848 597.465210,627.518188 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M834.852905,606.251038 
	C838.349426,605.530579 841.526978,604.936157 844.205750,607.316528 
	C845.269287,608.261536 846.803284,609.351318 845.667175,611.052246 
	C844.658264,612.562683 843.167114,612.432373 841.758545,611.395752 
	C840.339661,610.351562 838.876831,609.744812 837.017822,611.057739 
	C837.033142,613.822388 839.424377,614.255432 841.264160,615.055054 
	C844.830688,616.605042 847.940613,618.494995 847.197998,623.065552 
	C846.527039,627.195557 843.367126,628.905762 839.689331,629.099609 
	C835.428833,629.324219 831.959534,627.711975 830.831055,622.984741 
	C833.021729,620.770813 834.637573,621.761536 836.453918,623.342896 
	C838.065186,624.745850 840.272400,625.574402 841.429382,623.018799 
	C842.475525,620.708130 840.268738,620.004822 838.574402,619.246521 
	C830.104370,615.456177 828.865051,611.540710 834.852905,606.251038 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M862.376953,611.934326 
	C860.375244,610.729797 858.774536,609.299988 856.505188,611.270935 
	C856.962036,614.106628 859.630920,614.318237 861.546387,615.171875 
	C864.735840,616.593262 866.845886,618.695679 866.644287,622.320190 
	C866.459595,625.640259 864.579407,627.781311 861.353271,628.775635 
	C857.820984,629.864258 854.784790,629.004089 852.243225,626.476990 
	C851.199585,625.439270 850.056824,623.939941 851.211243,622.523438 
	C852.440674,621.015076 854.130005,621.322083 855.557251,622.632629 
	C855.922913,622.968506 856.283325,623.321167 856.693359,623.595581 
	C858.182800,624.592407 859.857727,625.251343 861.046936,623.429932 
	C862.330750,621.463684 860.739685,620.373718 859.221008,619.589050 
	C857.754578,618.831482 856.146179,618.352539 854.660889,617.626892 
	C851.861755,616.259521 850.202393,614.113525 850.824768,610.853821 
	C851.425415,607.707214 853.451355,605.928833 856.662781,605.706665 
	C860.036072,605.473389 863.523560,605.371338 865.366272,608.961487 
	C866.742126,611.641968 864.809448,612.043091 862.376953,611.934326 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M429.689880,629.182434 
	C426.501953,629.468384 423.935425,628.889343 421.953827,626.843018 
	C420.861206,625.714661 419.143311,624.365540 420.617004,622.632996 
	C421.909698,621.113281 423.586395,621.636963 424.996948,622.932007 
	C427.335876,625.079285 429.506561,625.532715 431.380676,622.318970 
	C429.985809,619.636292 427.327698,619.307495 425.150574,618.255676 
	C422.198761,616.829712 420.460022,614.755737 420.656738,611.231140 
	C420.825867,608.200439 422.635712,606.646729 425.182404,605.999084 
	C428.353302,605.192749 431.494965,605.404114 433.955017,608.042053 
	C434.777649,608.924133 435.535706,609.931335 434.655457,611.119995 
	C433.891693,612.151245 432.682770,612.497437 431.536499,611.888733 
	C429.816193,610.975342 428.256561,609.490784 425.950531,611.174133 
	C426.038361,614.040588 428.517120,614.340820 430.335541,615.107849 
	C433.592468,616.481812 436.381592,618.208923 436.250854,622.221497 
	C436.123688,626.124146 433.536438,628.060547 429.689880,629.182434 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M948.614624,628.148926 
	C946.634949,628.344604 945.585388,627.931519 944.646423,626.323975 
	C942.264587,622.245850 937.763245,622.280579 935.079346,626.167236 
	C933.880188,627.903809 933.880127,627.903748 930.039490,627.799011 
	C931.552429,620.607300 934.397949,613.981384 937.069580,607.338196 
	C937.970398,605.098267 941.117859,604.820740 941.974976,606.580933 
	C945.283508,613.374939 948.929382,620.170654 948.614624,628.148926 
M938.265503,617.246460 
	C938.009949,618.192017 937.607666,619.235718 939.058960,619.529541 
	C939.860229,619.691711 940.914307,619.670898 941.226685,618.848999 
	C942.029846,616.736023 940.604980,615.151367 939.892761,612.769531 
	C939.219421,614.545288 938.819153,615.600952 938.265503,617.246460 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M817.338196,623.989380 
	C819.778748,624.391907 821.922974,624.536499 824.065491,624.703796 
	C825.230774,624.794678 826.573486,624.816223 826.674866,626.377380 
	C826.776611,627.945190 825.509521,628.165100 824.308960,628.304810 
	C823.979309,628.343140 823.645203,628.358948 823.313171,628.358582 
	C809.071167,628.342957 812.018616,629.501404 811.666565,617.775452 
	C811.646606,617.110657 811.657593,616.444885 811.657715,615.779541 
	C811.659851,604.861206 812.049072,604.514404 822.839905,605.740417 
	C824.327515,605.909424 826.013916,605.837646 826.039795,607.984924 
	C826.065369,610.101379 824.467773,610.216858 822.924805,610.307617 
	C822.261230,610.346619 821.592468,610.305054 820.930054,610.354126 
	C819.186646,610.483032 816.776123,609.899414 816.657166,612.531433 
	C816.532227,615.298889 819.019409,614.682068 820.724304,614.873535 
	C821.713562,614.984619 822.723328,614.934265 823.705627,615.080017 
	C824.944519,615.263733 825.974976,615.809326 825.895081,617.292297 
	C825.815063,618.775940 824.722778,619.176392 823.480103,619.260010 
	C822.319885,619.338135 821.153748,619.341370 819.990051,619.352417 
	C816.864868,619.382019 815.616333,620.660034 817.338196,623.989380 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M622.446045,611.340698 
	C619.895691,614.052307 618.626404,616.743530 620.195923,620.139282 
	C621.915344,623.859009 624.387207,625.679260 628.488403,623.645813 
	C630.483154,622.656921 632.445496,621.551147 633.889893,624.374512 
	C630.721741,629.068298 626.131409,630.390137 621.035400,628.121582 
	C615.016602,625.442261 612.682129,617.425415 616.046265,610.989136 
	C618.780701,605.757690 625.786316,603.835571 631.202637,606.911804 
	C632.579346,607.693726 634.565796,608.523682 633.650574,610.580872 
	C632.795593,612.502869 631.034119,612.208801 629.387329,611.314331 
	C627.217346,610.135498 625.000000,609.872375 622.446045,611.340698 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M518.683655,605.983032 
	C522.256165,605.461853 525.408508,605.378906 528.169434,607.347473 
	C529.334595,608.178284 530.976257,609.074524 529.880615,610.890503 
	C528.939819,612.449890 527.556030,612.096558 525.963013,611.513367 
	C519.487000,609.142395 515.724487,611.832153 516.203674,618.313538 
	C516.574158,623.324524 520.066406,625.561279 524.814209,623.668823 
	C526.607666,622.953979 528.546143,622.006836 529.582458,624.149719 
	C530.725830,626.513916 528.236023,627.215820 526.775696,627.986084 
	C521.398743,630.822021 515.055176,628.801941 512.247253,623.516235 
	C508.711853,616.861084 511.187775,609.729187 518.683655,605.983032 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M671.818237,619.531372 
	C671.604065,608.555786 678.939514,602.717896 687.549988,606.594177 
	C689.290039,607.377563 691.802246,608.160034 690.695129,610.718201 
	C689.716614,612.979187 687.776733,611.985107 686.020874,611.104797 
	C683.210388,609.695557 680.492859,609.892822 678.411560,612.511963 
	C676.086731,615.437622 675.841370,618.654114 677.979065,621.727844 
	C679.933472,624.538147 682.638306,625.339966 685.832092,623.673340 
	C687.736145,622.679688 689.546875,622.207214 690.990662,624.728271 
	C688.707031,628.525513 685.138733,629.567566 681.184998,629.094055 
	C675.889343,628.459961 673.159668,624.857178 671.818237,619.531372 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M734.289612,621.287354 
	C731.895569,622.259399 732.455017,624.141846 732.255188,625.703064 
	C732.062500,627.208618 731.514404,628.239624 729.774353,628.102966 
	C728.306763,627.987732 727.781860,626.991089 727.773560,625.738159 
	C727.735107,619.936584 727.743958,614.134644 727.771912,608.332947 
	C727.778076,607.046387 728.410522,606.277222 729.741394,605.855835 
	C735.421387,604.057373 742.047058,606.585266 743.183594,611.081299 
	C744.549988,616.486389 741.798767,619.756592 734.289612,621.287354 
M734.510925,610.407837 
	C732.026550,610.675110 732.240784,612.509705 732.519958,614.144531 
	C732.807983,615.831177 734.234192,615.973022 735.639587,615.838623 
	C737.077881,615.700989 738.378662,615.103638 738.431030,613.528198 
	C738.498230,611.507507 737.064697,610.667664 734.510925,610.407837 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M440.960602,626.735168 
	C440.768799,620.965942 440.845184,615.653259 440.627472,610.352661 
	C440.487427,606.942200 441.736450,605.423645 445.216797,605.699646 
	C447.361298,605.869751 449.528656,605.735046 451.684906,605.779175 
	C453.132202,605.808777 454.309998,606.205505 454.378204,607.986572 
	C454.446503,609.769531 453.358002,610.059326 451.882355,610.347290 
	C449.693085,610.774536 445.969696,608.873596 445.686554,612.398132 
	C445.366669,616.380798 449.385620,614.320007 451.426422,615.043152 
	C452.735779,615.507141 454.104889,615.779785 453.940765,617.525452 
	C453.800903,619.012817 452.548523,619.214050 451.356293,619.294495 
	C450.033020,619.383850 448.696259,619.326660 447.381775,619.476868 
	C446.014832,619.632874 445.432587,620.559082 445.406708,621.901794 
	C445.381500,623.210083 445.823120,624.212219 447.192200,624.488098 
	C447.996277,624.650085 448.871063,624.489258 449.661499,624.685425 
	C451.493866,625.140076 454.841064,623.412109 454.719940,626.720825 
	C454.625275,629.306458 451.495087,628.352295 449.723419,628.293945 
	C446.841919,628.198975 443.736786,629.340881 440.960602,626.735168 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M481.971191,616.883240 
	C480.978210,613.213013 478.698822,610.296326 479.072815,605.664429 
	C486.961365,607.300110 484.233582,615.705994 488.632141,619.003601 
	C492.576202,615.775696 489.954865,607.211121 496.822479,605.809998 
	C497.451141,606.160706 498.079773,606.511414 498.708435,606.862122 
	C496.127686,613.577820 493.882690,620.453430 490.798157,626.929199 
	C489.593201,629.458862 486.798553,628.935974 485.542816,626.037720 
	C484.293243,623.153625 483.248749,620.180664 481.971191,616.883240 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M799.253113,610.940796 
	C797.828125,613.533203 798.806091,614.629150 801.174316,614.829895 
	C802.330444,614.927856 803.497864,614.886292 804.656067,614.967102 
	C806.138123,615.070374 807.217896,615.654724 807.216309,617.367615 
	C807.214417,619.321472 805.771362,619.447876 804.444031,619.322815 
	C800.283875,618.931213 797.571167,619.894348 798.253113,624.914368 
	C798.451233,626.372864 798.248352,628.072876 796.099121,628.105103 
	C793.610901,628.142334 793.716248,626.226868 793.698181,624.588074 
	C793.643372,619.608032 793.732910,614.625916 793.642456,609.646851 
	C793.594299,606.993225 794.523193,605.576538 797.371887,605.715515 
	C799.690796,605.828796 802.020020,605.718384 804.341003,605.805725 
	C805.710205,605.857239 807.044250,606.138000 807.084473,607.962769 
	C807.124023,609.755676 805.913574,610.132446 804.480225,610.258484 
	C802.834839,610.403137 801.189880,610.551880 799.253113,610.940796 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M581.648438,617.170898 
	C581.570496,613.657532 582.513489,610.013550 577.413818,610.110474 
	C576.246948,610.132629 575.883484,609.038330 575.901123,607.940063 
	C575.925110,606.447632 576.897400,605.886108 578.166260,605.870728 
	C582.307739,605.820557 586.450745,605.815125 590.591858,605.880737 
	C591.816406,605.900085 592.876282,606.423340 592.973328,607.890747 
	C593.091370,609.675781 591.896118,610.258728 590.456360,610.227722 
	C586.687256,610.146667 586.187866,612.428345 586.314026,615.451416 
	C586.438416,618.430542 586.391968,621.420959 586.306580,624.403137 
	C586.261475,625.980713 586.579651,627.995728 584.108093,628.092346 
	C581.623657,628.189453 581.747253,626.243225 581.695496,624.602661 
	C581.622437,622.283386 581.659729,619.960693 581.648438,617.170898 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M955.233154,628.052124 
	C952.424988,621.336792 954.069885,614.567078 953.815002,607.892578 
	C953.762817,606.525330 954.710510,605.862549 956.119995,605.939514 
	C957.562317,606.018311 958.185242,606.896301 958.216248,608.189148 
	C958.299500,611.660950 958.530640,615.150513 958.284424,618.603149 
	C958.009644,622.456604 959.316223,624.261902 963.316284,623.735779 
	C964.122986,623.629639 964.967224,623.764282 965.790039,623.835449 
	C967.070679,623.946228 967.988770,624.485596 968.077026,625.923645 
	C968.185242,627.684692 967.105225,628.280273 965.611023,628.286377 
	C962.305725,628.299927 959.000122,628.230896 955.233154,628.052124 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M870.947998,619.923096 
	C870.980286,615.958191 870.960388,612.475708 871.075195,608.997742 
	C871.125916,607.460266 871.508423,605.922424 873.515442,605.885925 
	C875.785522,605.844604 876.196594,607.440247 876.204285,609.238953 
	C876.226196,614.377747 876.235840,619.516846 876.200439,624.655518 
	C876.188721,626.350891 876.095154,628.106018 873.725098,628.182251 
	C871.415833,628.256531 871.044434,626.666870 870.983765,624.882751 
	C870.933044,623.392334 870.958862,621.899292 870.947998,619.923096 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M534.019104,611.255493 
	C534.377502,608.830627 533.548035,605.874390 536.822327,606.000366 
	C540.108093,606.126770 539.168396,609.061951 539.230774,611.016296 
	C539.362732,615.149841 539.346069,619.292969 539.227234,623.427490 
	C539.170715,625.394958 539.969788,628.303467 536.534973,628.127930 
	C533.292236,627.962280 534.085327,625.130432 534.027527,623.140808 
	C533.917053,619.337463 534.007202,615.528198 534.019104,611.255493 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M667.325500,619.941650 
	C667.292603,622.250671 667.301147,624.075134 667.212219,625.894897 
	C667.148743,627.191895 666.556030,628.064636 665.088684,628.103699 
	C663.658936,628.141785 662.816711,627.421326 662.802368,626.074219 
	C662.738892,620.109497 662.741882,614.143738 662.777466,608.178650 
	C662.785156,606.894104 663.385925,605.984131 664.877502,605.973145 
	C666.619202,605.960266 667.211548,607.029358 667.238220,608.516296 
	C667.303650,612.161865 667.300720,615.808716 667.325500,619.941650 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M506.346497,612.126343 
	C506.336456,616.741516 506.354675,620.876831 506.298615,625.011108 
	C506.278229,626.515259 506.216949,628.140930 504.042084,628.104126 
	C501.936737,628.068481 501.773621,626.490112 501.756226,624.969360 
	C501.699402,620.008057 501.665314,615.045349 501.726562,610.084473 
	C501.747925,608.353699 501.388245,606.025269 504.115356,606.050110 
	C506.955658,606.075989 506.073181,608.521729 506.322723,610.159058 
	C506.396698,610.644592 506.341400,611.149780 506.346497,612.126343 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M194.886581,605.449280 
	C188.328140,602.938232 186.079636,598.381897 188.099258,592.427917 
	C189.793503,587.433105 196.106171,585.040283 202.423599,586.998230 
	C207.126068,588.455566 209.617218,593.816345 208.097290,599.207703 
	C206.672699,604.260864 201.686508,606.718201 194.886581,605.449280 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M212.266037,395.933411 
	C214.196594,396.995514 216.381378,397.680084 215.842346,399.945618 
	C215.333542,402.083984 213.265366,403.136169 211.261292,403.172882 
	C202.460175,403.334259 193.652573,403.386108 184.852737,403.208649 
	C182.521881,403.161591 179.874146,401.935791 180.127380,399.147186 
	C180.369720,396.478363 182.970779,395.688446 185.436279,395.687988 
	C194.239685,395.686310 203.043091,395.769287 212.266037,395.933411 
z"/>
<path fill="#000000" opacity="1.000000" stroke="none" 
	d="
M253.572510,489.740173 
	C266.290314,493.420990 272.077698,502.395660 269.373047,513.599304 
	C266.888367,523.891907 257.729218,529.911560 247.140854,528.211060 
	C236.669205,526.529175 229.753265,517.474487 230.692764,506.676178 
	C231.532166,497.028290 239.880096,489.725525 250.141037,489.669159 
	C251.139343,489.663696 252.137833,489.693573 253.572510,489.740173 
z"/>
</svg></div>
            <div class="rut">76.395.623-7</div>
            <div class="numero-boleta">BOLETA</div>
            <div>Nro ${boleta.numero}</div>
          </div>
          
          <div class="empresa">IMPORTADORA SMART SPA</div>
          <div class="detalles">
            <div class="detalle">IMP Y COMER DE EQUIPOS ELECTRONICOS, REPARACION Y</div>
            <div class="detalle">CLAVERO 85, LOCAL 39-26-11</div>
            <div class="detalle">Fono: +56996943685</div>
            <div class="detalle">Vendedor: ${boleta.vendedor}</div>
            <div class="detalle">Fecha: ${fecha} ${hora}</div>
            <div class="detalle">Forma de Pago: ${boleta.formaPago}</div>
          </div>
          
          <div class="productos">
            ${boleta.productos
              .map(
                (p: any) => `
              <div class="producto">
                <div class="producto-header">
                  <span>${p.cantidad}</span>
                  <span>${p.nombre}</span>
                </div>
                <div class="producto-sku">SKU: ${p.sku}</div>
                <div class="producto-precio">
                  <span>$${p.precio_cliente.toLocaleString('es-CL')}</span>
                  <span>$${p.subtotal.toLocaleString('es-CL')}</span>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
          
          <div class="totales">
            <div class="total">TOTAL: $${boleta.total.toLocaleString(
              'es-CL'
            )}</div>
            <div>Monto Recibido: $${boleta.montoRecibido.toLocaleString(
              'es-CL'
            )}</div>
            <div>Vuelto: $${boleta.vuelto.toLocaleString('es-CL')}</div>
          </div>
          
          <div class="footer">
            <div class="no-comercial">NO APTA PARA USO COMERCIAL</div>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  mostrarMensaje(mensaje: string, color: string) {
    this.toastMessage = mensaje;
    this.toastColor = color;
    this.showToast = true;
    setTimeout(() => {
      this.showToast = false;
    }, 3000);
  }
}
