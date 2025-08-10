import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { 
  IonContent, 
  IonCard, 
  IonCardHeader, 
  IonCardTitle, 
  IonCardSubtitle, 
  IonCardContent, 
  IonItem, 
  IonLabel, 
  IonInput, 
  IonButton, 
  IonIcon, 
  IonNote,
  IonRow,
  IonList,
  IonListHeader
} from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { ToastController } from '@ionic/angular/standalone';
import { HeaderComponent } from '../components/header/header.component';
import { RepuestosService, RepuestoType } from '../../assets/marcas/services/repuestos.service';

@Component({
  selector: 'app-ingreso-repuestos',
  templateUrl: './ingreso-repuestos.component.html',
  styleUrls: ['./ingreso-repuestos.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    HeaderComponent,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    IonIcon,
    IonNote,
    IonRow,
    IonList,
    IonListHeader
  ]
})
export class IngresoRepuestosComponent implements OnInit {
  repuestoForm: FormGroup;
  isSubmitting = false;
  nombreRepuesto = '';
  repuestos: RepuestoType[] = [];
  loading = false;

  constructor(
    private formBuilder: FormBuilder,
    private toastController: ToastController,
    private repuestosService: RepuestosService
  ) {
    this.repuestoForm = this.formBuilder.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]]
    });
  }

  ngOnInit() {
    this.cargarRepuestos();
  }

  // Se ejecuta cuando la vista está a punto de entrar
  ionViewWillEnter() {
    this.clearData();
    this.cargarRepuestos();
  }

  // Se ejecuta cuando la vista está a punto de salir
  ionViewWillLeave() {
    this.clearData();
  }

  // Método para limpiar todos los datos
  private clearData() {
    this.nombreRepuesto = '';
    this.repuestos = [];
    this.isSubmitting = false;
    this.loading = false;
    this.repuestoForm.reset();
  }

  cargarRepuestos() {
    this.loading = true;
    this.repuestosService.getRepuestosTypes().subscribe({
      next: (repuestos: RepuestoType[]) => {
        this.repuestos = repuestos;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error cargando repuestos:', error);
        this.loading = false;
        this.showToast('Error al cargar los repuestos', 'danger');
      }
    });
  }

  async agregarRepuesto() {
    if (this.nombreRepuesto.trim().length >= 3) {
      this.isSubmitting = true;
      
      try {
        console.log('Enviando repuesto:', this.nombreRepuesto);

        const response = await this.repuestosService.createRepuesto(this.nombreRepuesto).toPromise();
        
        console.log('Respuesta del servidor:', response);
        
        // Mostrar mensaje de éxito
        await this.showToast('Tipo de repuesto guardado exitosamente', 'success');
        
        // Limpiar input
        this.nombreRepuesto = '';
        
        // Recargar la lista de repuestos
        this.cargarRepuestos();
        
      } catch (error) {
        console.error('Error al guardar tipo de repuesto:', error);
        await this.showToast('Error al guardar el tipo de repuesto', 'danger');
      } finally {
        this.isSubmitting = false;
      }
    } else {
      await this.showToast('Por favor ingrese un nombre válido (mínimo 3 caracteres)', 'warning');
    }
  }

  async showToast(message: string, color: 'success' | 'danger' | 'warning' = 'success') {
    const toast = await this.toastController.create({
      message: message,
      duration: 3000,
      color: color,
      position: 'bottom',
      cssClass: 'toast-above-footer'
    });
    await toast.present();
  }

  async eliminarRepuesto(id: number) {
    try {
      await this.repuestosService.deleteRepuesto(id).toPromise();
      await this.showToast('Repuesto eliminado exitosamente', 'success');
      this.cargarRepuestos(); // Recargar la lista
    } catch (error) {
      console.error('Error al eliminar repuesto:', error);
      await this.showToast('Error al eliminar el repuesto', 'danger');
    }
  }
}
