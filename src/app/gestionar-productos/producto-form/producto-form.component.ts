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
  IonList,
  IonItem,
  IonLabel,
  IonInput,
  IonTextarea,
  IonSelect,
  IonSelectOption,
  IonItemDivider,
  IonNote,
  IonSpinner
} from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { ProductosService } from '../../services/productos.service';
import { Producto } from '../../models/producto.model';

@Component({
  selector: 'app-producto-form',
  templateUrl: './producto-form.component.html',
  styleUrls: ['./producto-form.component.scss'],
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
    IonList,
    IonItem,
    IonLabel,
    IonInput,
    IonTextarea,
    IonSelect,
    IonSelectOption,
    IonItemDivider,
    IonNote,
    IonSpinner
  ]
})
export class ProductoFormComponent implements OnInit {
  @Input() producto: Producto | null = null;
  
  productoForm: FormGroup;
  cargando = false;
  esEdicion = false;

  constructor(
    private formBuilder: FormBuilder,
    private modalController: ModalController,
    private toastController: ToastController,
    private productosService: ProductosService
  ) {
    this.productoForm = this.formBuilder.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      sku: ['', [Validators.required, Validators.minLength(3)]],
      precio_cliente: [0, [Validators.required, Validators.min(0)]],
      precio_mayorista: [0, [Validators.min(0)]],
      stock: [0, [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit() {
    if (this.producto) {
      this.esEdicion = true;
      this.cargarProducto();
    }
  }

  cargarProducto() {
    if (this.producto) {
      this.productoForm.patchValue({
        nombre: this.producto.nombre,
        sku: this.producto.sku,
        precio_cliente: this.producto.precio_cliente,
        precio_mayorista: this.producto.precio_mayorista,
        stock: this.producto.stock
      });
    }
  }

  async guardarProducto() {
    if (this.productoForm.valid) {
      this.cargando = true;
      const productoData = this.productoForm.value;

      try {
        if (this.esEdicion && this.producto) {
          await this.productosService.actualizarProducto(this.producto.id!, productoData).toPromise();
        } else {
          await this.productosService.crearProducto(productoData).toPromise();
        }

        this.mostrarToast(
          this.esEdicion ? 'Producto actualizado correctamente' : 'Producto creado correctamente',
          'success'
        );
        
        this.modalController.dismiss({ guardado: true });
      } catch (error) {
        console.error('Error al guardar producto:', error);
        this.mostrarToast('Error al guardar producto', 'danger');
      } finally {
        this.cargando = false;
      }
    } else {
      this.marcarCamposInvalidos();
    }
  }

  marcarCamposInvalidos() {
    Object.keys(this.productoForm.controls).forEach(key => {
      const control = this.productoForm.get(key);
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
    const control = this.productoForm.get(campo);
    if (control?.errors && control.touched) {
      if (control.errors['required']) return 'Este campo es requerido';
      if (control.errors['minlength']) return `Mínimo ${control.errors['minlength'].requiredLength} caracteres`;
      if (control.errors['min']) return `El valor mínimo es ${control.errors['min'].min}`;
    }
    return '';
  }

  esCampoInvalido(campo: string): boolean {
    const control = this.productoForm.get(campo);
    return !!(control?.invalid && control.touched);
  }
}
