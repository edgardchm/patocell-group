import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { 
  ModalController, 
  ToastController,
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
  IonCardSubtitle,
  IonCardContent,
  IonList,
  IonItem,
  IonLabel,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonItemDivider,
  IonNote,
  IonSpinner
} from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { ProductosService } from '../../services/productos.service';
import { Producto, StockUpdate } from '../../models/producto.model';

@Component({
  selector: 'app-stock-modal',
  templateUrl: './stock-modal.component.html',
  styleUrls: ['./stock-modal.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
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
    IonCardSubtitle,
    IonCardContent,
    IonList,
    IonItem,
    IonLabel,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonItemDivider,
    IonNote,
    IonSpinner
  ]
})
export class StockModalComponent implements OnInit {
  @Input() producto: Producto | null = null;
  
  stockForm: FormGroup;
  cargando = false;
  operacionSeleccionada = 'agregar';
  stockActual = 0;

  constructor(
    private formBuilder: FormBuilder,
    private modalController: ModalController,
    private toastController: ToastController,
    private productosService: ProductosService
  ) {
    this.stockForm = this.formBuilder.group({
      operacion: ['agregar', Validators.required],
      cantidad: [0, [Validators.required, Validators.min(1)]]
    });
  }

  ngOnInit() {
    if (this.producto) {
      this.stockActual = this.producto.stock || 0;
      this.stockForm.patchValue({
        operacion: 'agregar',
        cantidad: 1
      });
    }
  }

  onOperacionChange(event: any) {
    this.operacionSeleccionada = event.detail.value;
    this.actualizarValidaciones();
  }

  actualizarValidaciones() {
    const cantidadControl = this.stockForm.get('cantidad');
    if (this.operacionSeleccionada === 'quitar') {
      cantidadControl?.setValidators([
        Validators.required, 
        Validators.min(1), 
        Validators.max(this.stockActual)
      ]);
    } else {
      cantidadControl?.setValidators([Validators.required, Validators.min(1)]);
    }
    cantidadControl?.updateValueAndValidity();
  }

  calcularStockResultante(): number {
    const cantidad = this.stockForm.get('cantidad')?.value || 0;
    
    switch (this.operacionSeleccionada) {
      case 'agregar':
        return this.stockActual + cantidad;
      case 'quitar':
        return this.stockActual - cantidad;
      case 'setear':
        return cantidad;
      default:
        return this.stockActual;
    }
  }

  async actualizarStock() {
    if (this.stockForm.valid && this.producto) {
      this.cargando = true;
      const stockUpdate: StockUpdate = {
        stock: this.stockForm.get('cantidad')?.value,
        operacion: this.operacionSeleccionada as 'agregar' | 'quitar' | 'setear'
      };

      try {
        await this.productosService.actualizarStock(this.producto.id!, stockUpdate).toPromise();
        
        this.mostrarToast('Stock actualizado correctamente', 'success');
        this.modalController.dismiss({ actualizado: true });
      } catch (error) {
        console.error('Error al actualizar stock:', error);
        this.mostrarToast('Error al actualizar stock', 'danger');
      } finally {
        this.cargando = false;
      }
    } else {
      this.marcarCamposInvalidos();
    }
  }

  marcarCamposInvalidos() {
    Object.keys(this.stockForm.controls).forEach(key => {
      const control = this.stockForm.get(key);
      if (control?.invalid) {
        control.markAsTouched();
      }
    });
  }

  cancelar() {
    this.modalController.dismiss();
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

  getCampoError(campo: string): string {
    const control = this.stockForm.get(campo);
    if (control?.errors && control.touched) {
      if (control.errors['required']) return 'Este campo es requerido';
      if (control.errors['min']) return `El valor mínimo es ${control.errors['min'].min}`;
      if (control.errors['max']) return `El valor máximo es ${control.errors['max'].max}`;
    }
    return '';
  }

  esCampoInvalido(campo: string): boolean {
    const control = this.stockForm.get(campo);
    return !!(control?.invalid && control.touched);
  }

  getOperacionDescripcion(): string {
    switch (this.operacionSeleccionada) {
      case 'agregar':
        return 'Agregar al stock actual';
      case 'quitar':
        return 'Quitar del stock actual';
      case 'setear':
        return 'Establecer nuevo valor';
      default:
        return '';
    }
  }
}
