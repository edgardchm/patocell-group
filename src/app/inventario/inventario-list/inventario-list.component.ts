import { Component, OnInit } from '@angular/core';
import { HeaderComponent } from '../../components/header/header.component';
import { IonContent, IonSearchbar, IonButton, IonIcon, IonSelect, IonSelectOption, IonSpinner, IonSegment, IonSegmentButton, IonLabel, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonChip, IonInput, IonItem, IonToast, IonAvatar, IonBadge } from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RepuestosService, RepuestoType, Marca, RepuestoDetalle, LoginCredentials } from '../../../assets/marcas/services/repuestos.service';
import { ScannerService, ProductoScanner } from '../../../assets/marcas/services/scanner.service';

interface Producto {
  id: number;
  name: string;
  type: string;
  price: number;
  priceMayor: number;
  priceCliente: number;
  available: boolean;
  brand: string;
  brandLogo: string;
  stock: number;
}

@Component({
  selector: 'app-inventario-list',
  templateUrl: './inventario-list.component.html',
  styleUrls: ['./inventario-list.component.scss'],
  standalone: true,
  imports: [HeaderComponent, IonContent, IonSearchbar, IonButton, IonIcon, IonSelect, IonSelectOption, IonSpinner, IonSegment, IonSegmentButton, IonLabel, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonChip, IonInput, IonItem, IonToast, IonAvatar, IonBadge, CommonModule, FormsModule]
})
export class InventarioListComponent implements OnInit {

  productos: Producto[] = [];
  repuestosTypes: RepuestoType[] = [];
  marcas: Marca[] = [];
  loading: boolean = false;
  loadingMarcas: boolean = false;
  loadingRepuestos: boolean = false;
  error: string = '';
  selectedPriceType: string = 'cliente';

  // Mapeo de marcas a logos
  brandLogos: { [key: string]: string } = {
    'motorola': 'assets/marcas/moto.png',
    'apple': 'assets/marcas/apple.svg',
    'lg': 'assets/marcas/lg.png',
    'tcl': 'assets/marcas/tcl.png',
    'nokia': 'assets/marcas/nokia.svg',
    'oppo': 'assets/marcas/oppo.webp',
    'zte': 'assets/marcas/zte.webp',
    'samsung': 'assets/marcas/samsung.svg',
    'xiaomi': 'assets/marcas/xiaomi.png',
    'infinix': 'assets/marcas/infinix.png',
    'huawei': 'assets/marcas/huawei.png',
    'vivo': 'assets/marcas/vivo.svg',
    'honor': 'assets/marcas/honor.png',
    'lenovo': 'assets/marcas/lenovo.png',
    'hp': 'assets/marcas/hp.png',
  };

  selectedRepuestoType: string = '';
  selectedRepuestoTypeId: number = 0;
  selectedBrand: string = '';
  selectedBrandId: number = 0;
  
  // Búsqueda por SKU
  skuBusqueda: string = '';
  productoEncontrado: ProductoScanner | null = null;
  loadingSKU: boolean = false;
  errorSKU: string = '';

  constructor(
    private repuestosService: RepuestosService,
    private scannerService: ScannerService
  ) { }

  ngOnInit() {
    this.loadRepuestosTypes();
  }

  // Se ejecuta cuando la vista está a punto de entrar
  ionViewWillEnter() {
    this.clearData();
    this.loadRepuestosTypes();
  }

  // Se ejecuta cuando la vista está a punto de salir
  ionViewWillLeave() {
    this.clearData();
  }

  // Método para limpiar todos los datos
  private clearData() {
    this.productos = [];
    this.repuestosTypes = [];
    this.marcas = [];
    this.loading = false;
    this.loadingMarcas = false;
    this.loadingRepuestos = false;
    this.error = '';
    this.selectedRepuestoType = '';
    this.selectedRepuestoTypeId = 0;
    this.selectedBrand = '';
    this.selectedBrandId = 0;
    this.selectedPriceType = 'cliente';
    
    // Limpiar búsqueda por SKU
    this.skuBusqueda = '';
    this.productoEncontrado = null;
    this.loadingSKU = false;
    this.errorSKU = '';
  }

  loadRepuestosTypes() {
    this.loading = true;
    this.error = '';

    this.repuestosService.getTiposRepuestos().subscribe({
      next: (repuestosTypes: RepuestoType[]) => {
        this.repuestosTypes = repuestosTypes;
        
        // No seleccionar ningún valor por defecto para que se muestre el placeholder
        this.selectedRepuestoType = '';
        this.selectedRepuestoTypeId = 0;
        
        this.loading = false;
      },
      error: (error) => {
        console.error('Error cargando tipos de repuestos:', error);
        this.error = 'Error al cargar los tipos de repuestos. Por favor, inténtalo de nuevo.';
        this.loading = false;
      }
    });
  }

  onRepuestoTypeChange(event: any) {
    const selectedType = event.target.value;
    this.selectedRepuestoType = selectedType;
    
    // Encontrar el ID del tipo seleccionado
    const selectedTypeObj = this.repuestosTypes.find(type => type.nombre === selectedType);
    if (selectedTypeObj) {
      this.selectedRepuestoTypeId = selectedTypeObj.id;
      this.loadMarcasPorTipo(selectedTypeObj.id);
    }
  }

  loadMarcasPorTipo(tipoId: number) {
    this.loadingMarcas = true;
    this.marcas = [];
    this.productos = [];
    this.selectedBrand = '';
    this.selectedBrandId = 0;

    this.repuestosService.getMarcasPorTipoRepuesto(tipoId).subscribe({
      next: (marcas: Marca[]) => {
        this.marcas = marcas;
        this.loadingMarcas = false;
      },
      error: (error) => {
        console.error('Error cargando marcas:', error);
        this.loadingMarcas = false;
        this.error = 'Error al cargar las marcas. Por favor, inténtalo de nuevo.';
      }
    });
  }

  selectBrand(marca: Marca) {
    this.selectedBrand = marca.marca.toLowerCase();
    this.selectedBrandId = marca.id;
    
    // Cargar repuestos para la marca y tipo seleccionados
    this.loadRepuestosPorMarcaTipo(marca.id, this.selectedRepuestoTypeId);
  }

  loadRepuestosPorMarcaTipo(marcaId: number, tipoId: number) {
    this.loadingRepuestos = true;
    this.productos = [];

    this.repuestosService.getRepuestosPorTipoMarca(tipoId, marcaId).subscribe({
      next: (repuestos: RepuestoDetalle[]) => {
        // Convertir los repuestos al formato de productos
        this.productos = repuestos.map(repuesto => ({
          id: repuesto.id,
          name: repuesto.nombre,
          type: this.selectedRepuestoType,
          price: parseFloat(repuesto.precio_cliente),
          priceMayor: parseFloat(repuesto.precio_mayor),
          priceCliente: parseFloat(repuesto.precio_cliente),
          available: repuesto.stock > 0, // Disponible si hay stock
          brand: this.selectedBrand,
          brandLogo: this.brandLogos[this.selectedBrand] || 'assets/marcas/default.svg',
          stock: repuesto.stock
        }));
        
        this.loadingRepuestos = false;
      },
      error: (error) => {
        console.error('Error cargando repuestos:', error);
        this.loadingRepuestos = false;
        this.error = 'Error al cargar los repuestos. Por favor, inténtalo de nuevo.';
      }
    });
  }

  onPriceTypeChange(event: any) {
    this.selectedPriceType = event.detail.value;
  }

  getDisplayPrice(product: Producto): number {
    return this.selectedPriceType === 'mayorista' ? product.priceMayor : product.priceCliente;
  }

  dismissWarning() {
    // Lógica para cerrar el banner de advertencia
    const warningBanner = document.querySelector('.warning-banner');
    if (warningBanner) {
      warningBanner.remove();
    }
  }

  resetFilters() {
    this.selectedRepuestoType = '';
    this.selectedRepuestoTypeId = 0;
    this.selectedBrand = '';
    this.selectedBrandId = 0;
    this.marcas = [];
    this.productos = [];
    this.selectedPriceType = 'cliente';
  }

  onImageError(event: Event) {
    const img = event.target as HTMLImageElement;
    if (img) {
      img.src = 'assets/marcas/default.svg';
    }
  }

  onImageLoad(marca: string) {
    // Método para manejar la carga exitosa de imágenes si es necesario en el futuro
  }

  /**
   * Busca un producto por SKU
   */
  buscarProductoPorSKU() {
    if (!this.skuBusqueda.trim()) {
      this.errorSKU = 'Por favor, ingresa un SKU para buscar';
      return;
    }

    const skuLimpio = this.scannerService.limpiarSKU(this.skuBusqueda);
    
    if (!this.scannerService.validarFormatoSKU(skuLimpio)) {
      this.errorSKU = 'Formato de SKU inválido';
      return;
    }

    this.loadingSKU = true;
    this.errorSKU = '';
    this.productoEncontrado = null;

    this.scannerService.buscarProductoPorSKU(skuLimpio).subscribe({
      next: (response: any) => {
        if (response.productos && response.productos.length > 0) {
          this.productoEncontrado = response.productos[0];
        } else {
          this.productoEncontrado = response;
        }
        this.loadingSKU = false;
      },
      error: (error) => {
        console.error('Error buscando producto:', error);
        this.errorSKU = 'No se pudo encontrar el producto. Verifica el SKU e inténtalo de nuevo.';
        this.loadingSKU = false;
        this.productoEncontrado = null;
      }
    });
  }

  /**
   * Limpia la búsqueda por SKU
   */
  limpiarBusquedaSKU() {
    this.skuBusqueda = '';
    this.productoEncontrado = null;
    this.errorSKU = '';
  }
}
