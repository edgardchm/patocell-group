import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { 
  AlertController, 
  ModalController, 
  ToastController,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonTitle,
  IonButton,
  IonIcon,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
  IonSearchbar,
  IonSpinner,
  IonBadge,
  IonList,
  IonItem,
  IonLabel,
  IonNote
} from '@ionic/angular/standalone';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductosService } from '../services/productos.service';
import { Producto, ProductoFiltros } from '../models/producto.model';
import { ProductoFormComponent } from './producto-form/producto-form.component';
import { StockModalComponent } from './stock-modal/stock-modal.component';

@Component({
  selector: 'app-gestionar-productos',
  templateUrl: './gestionar-productos.component.html',
  styleUrls: ['./gestionar-productos.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonButton,
    IonIcon,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonGrid,
    IonRow,
    IonCol,
    IonSearchbar,
    IonSpinner,
    IonBadge,
    IonList,
    IonItem,
    IonLabel,
    IonNote
  ]
})
export class GestionarProductosComponent implements OnInit, OnDestroy {
  productos: Producto[] = [];
  paginacion: any = null;
  totalProductos = 0;
  paginaActual = 1;
  productosPorPagina = 10;
  totalPaginas = 0;
  cargando = false;
  filtros: ProductoFiltros = {};
  busqueda = '';
  ordenarPor = 'nombre';
  orden = 'asc' as 'asc' | 'desc';
  
  private destroy$ = new Subject<void>();
  private busquedaSubject = new Subject<string>();

  constructor(
    private productosService: ProductosService,
    private router: Router,
    private alertController: AlertController,
    private modalController: ModalController,
    private toastController: ToastController
  ) {
    // Configurar búsqueda con debounce
    this.busquedaSubject.pipe(
      takeUntil(this.destroy$),
      debounceTime(500),
      distinctUntilChanged()
    ).subscribe(busqueda => {
      this.filtros.busqueda = busqueda;
      this.paginaActual = 1;
      this.cargarProductos();
    });
  }

  ngOnInit() {
    this.cargarProductos();
    this.cargarTotalProductos();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  cargarProductos() {
    this.cargando = true;
    this.filtros = {
      ...this.filtros,
      pagina: this.paginaActual,
      por_pagina: this.productosPorPagina,
      ordenar_por: this.ordenarPor,
      orden: this.orden
    };

    this.productosService.getProductos(this.filtros)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.productos = response.productos;
          this.paginacion = response.paginacion;
          this.totalProductos = response.paginacion?.total || 0;
          this.totalPaginas = response.paginacion?.total_paginas || 0;
          this.cargando = false;
        },
        error: (error) => {
          console.error('Error al cargar productos:', error);
          this.cargando = false;
          this.mostrarToast('Error al cargar productos', 'danger');
        }
      });
  }

  cargarTotalProductos() {
    this.productosService.getTotalProductos()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.totalProductos = response.total;
        },
        error: (error) => {
          console.error('Error al obtener total:', error);
        }
      });
  }

  onBusquedaChange(event: any) {
    const valor = event.detail.value;
    this.busquedaSubject.next(valor);
  }

  cambiarOrden(campo: string) {
    if (this.ordenarPor === campo) {
      this.orden = this.orden === 'asc' ? 'desc' : 'asc';
    } else {
      this.ordenarPor = campo;
      this.orden = 'asc';
    }
    this.cargarProductos();
  }

  cambiarPagina(pagina: number) {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.paginaActual = pagina;
      this.cargarProductos();
    }
  }

  async abrirFormulario(producto?: Producto) {
    const modal = await this.modalController.create({
      component: ProductoFormComponent,
      componentProps: {
        producto: producto || null
      },
      cssClass: 'producto-form-modal',
      backdropDismiss: false,
      showBackdrop: true
    });

    await modal.present();

    const { data } = await modal.onWillDismiss();
    if (data?.guardado) {
      this.cargarProductos();
      this.mostrarToast(
        producto ? 'Producto actualizado correctamente' : 'Producto creado correctamente',
        'success'
      );
    }
  }

  async abrirModalStock(producto: Producto) {
    const modal = await this.modalController.create({
      component: StockModalComponent,
      componentProps: {
        producto: producto
      },
      cssClass: 'stock-modal',
      backdropDismiss: false,
      showBackdrop: true
    });

    await modal.present();

    const { data } = await modal.onWillDismiss();
    if (data?.actualizado) {
      this.cargarProductos();
      this.mostrarToast('Stock actualizado correctamente', 'success');
    }
  }

  async confirmarEliminacion(producto: Producto) {
    const alert = await this.alertController.create({
      header: 'Confirmar eliminación',
      message: `¿Estás seguro de que quieres eliminar el producto "${producto.nombre}"?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.eliminarProducto(producto.id!);
          }
        }
      ]
    });

    await alert.present();
  }

  eliminarProducto(id: number) {
    this.productosService.eliminarProducto(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.mostrarToast('Producto eliminado correctamente', 'success');
          this.cargarProductos();
        },
        error: (error) => {
          console.error('Error al eliminar producto:', error);
          this.mostrarToast('Error al eliminar producto', 'danger');
        }
      });
  }

  async mostrarToast(mensaje: string, color: string = 'primary') {
    const toast = await this.toastController.create({
      message: mensaje,
      duration: 2000,
      color: color,
      position: 'top'
    });
    await toast.present();
  }

  getIconoOrden(campo: string): string {
    if (this.ordenarPor !== campo) return 'swap-vertical';
    return this.orden === 'asc' ? 'arrow-up' : 'arrow-down';
  }

  getClaseOrden(campo: string): string {
    if (this.ordenarPor !== campo) return '';
    return this.orden === 'asc' ? 'orden-asc' : 'orden-desc';
  }
}
