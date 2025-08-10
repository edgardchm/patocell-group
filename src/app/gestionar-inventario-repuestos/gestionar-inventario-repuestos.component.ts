import { Component, OnInit } from '@angular/core';
import { HeaderComponent } from '../components/header/header.component';
import { IonContent, IonButton, IonIcon, IonSpinner, IonInput, IonItem, IonLabel, IonTextarea, IonSelect, IonSelectOption, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonToast } from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RepuestosService, RepuestoType, Marca, CreateRepuestoMarcaRequest } from '../../assets/marcas/services/repuestos.service';

@Component({
  selector: 'app-gestionar-inventario-repuestos',
  templateUrl: './gestionar-inventario-repuestos.component.html',
  styleUrls: ['./gestionar-inventario-repuestos.component.scss'],
  standalone: true,
  imports: [HeaderComponent, IonContent, IonButton, IonIcon, IonSpinner, IonInput, IonItem, IonLabel, IonTextarea, IonSelect, IonSelectOption, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonToast, CommonModule, FormsModule]
})
export class GestionarInventarioRepuestosComponent implements OnInit {

  // Datos del formulario
  repuestoData = {
    nombre: '',
    descripcion: '',
    precio: 0,
    precio_mayor: 0,
    precio_cliente: 0,
    tipo_repuesto_id: 0,
    marca_id: 0,
    stock: 0
  };

  // Datos de selección
  repuestosTypes: RepuestoType[] = [];
  marcas: Marca[] = [];
  selectedTipoRepuesto: string = '';
  selectedMarca: string = '';

  // Estados de carga
  loading: boolean = false;
  loadingMarcas: boolean = false;
  saving: boolean = false;

  // Estados de error
  error: string = '';
  showToast: boolean = false;
  toastMessage: string = '';
  toastColor: string = 'success';

  constructor(private repuestosService: RepuestosService) { }

  ngOnInit() {
    this.loadRepuestosTypes();
  }

  loadRepuestosTypes() {
    this.loading = true;
    this.error = '';

    this.repuestosService.getTiposRepuestos().subscribe({
      next: (repuestosTypes: RepuestoType[]) => {
        this.repuestosTypes = repuestosTypes;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error cargando tipos de repuestos:', error);
        this.error = 'Error al cargar los tipos de repuestos. Por favor, inténtalo de nuevo.';
        this.loading = false;
      }
    });
  }

  onTipoRepuestoChange(event: any) {
    const selectedType = event.target.value;
    this.selectedTipoRepuesto = selectedType;
    
    // Encontrar el ID del tipo seleccionado
    const selectedTypeObj = this.repuestosTypes.find(type => type.nombre === selectedType);
    if (selectedTypeObj) {
      this.repuestoData.tipo_repuesto_id = selectedTypeObj.id;
      this.loadMarcasPorTipo(selectedTypeObj.id);
    }
  }

  loadMarcasPorTipo(tipoId: number) {
    this.loadingMarcas = true;
    this.marcas = [];
    this.selectedMarca = '';
    this.repuestoData.marca_id = 0;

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

  onMarcaChange(event: any) {
    const selectedMarca = event.target.value;
    this.selectedMarca = selectedMarca;
    
    // Encontrar el ID de la marca seleccionada
    const selectedMarcaObj = this.marcas.find(marca => marca.marca === selectedMarca);
    if (selectedMarcaObj) {
      this.repuestoData.marca_id = selectedMarcaObj.id;
    }
  }

  validateForm(): boolean {
    if (!this.repuestoData.nombre.trim()) {
      this.showErrorToast('El nombre del repuesto es requerido');
      return false;
    }
    if (!this.repuestoData.descripcion.trim()) {
      this.showErrorToast('La descripción es requerida');
      return false;
    }
    if (this.repuestoData.precio <= 0) {
      this.showErrorToast('El precio debe ser mayor a 0');
      return false;
    }
    if (this.repuestoData.precio_mayor <= 0) {
      this.showErrorToast('El precio mayor debe ser mayor a 0');
      return false;
    }
    if (this.repuestoData.precio_cliente <= 0) {
      this.showErrorToast('El precio cliente debe ser mayor a 0');
      return false;
    }
    if (this.repuestoData.stock < 0) {
      this.showErrorToast('El stock no puede ser negativo');
      return false;
    }
    if (this.repuestoData.tipo_repuesto_id === 0) {
      this.showErrorToast('Debe seleccionar un tipo de repuesto');
      return false;
    }
    if (this.repuestoData.marca_id === 0) {
      this.showErrorToast('Debe seleccionar una marca');
      return false;
    }
    
    // Debug: Verificar valores antes de enviar
    console.log('Validación completada. Stock:', this.repuestoData.stock);
    
    return true;
  }

  saveRepuesto() {
    if (!this.validateForm()) {
      return;
    }

    this.saving = true;
    this.error = '';

    const repuestoData: CreateRepuestoMarcaRequest = {
      nombre: this.repuestoData.nombre.trim(),
      descripcion: this.repuestoData.descripcion.trim(),
      precio: this.repuestoData.precio,
      precio_mayor: this.repuestoData.precio_mayor,
      precio_cliente: this.repuestoData.precio_cliente,
      tipo_repuesto_id: this.repuestoData.tipo_repuesto_id,
      marca_id: this.repuestoData.marca_id,
      stock: this.repuestoData.stock
    };

    // Debug: Verificar que el stock se está enviando
    console.log('Datos a enviar:', repuestoData);
    console.log('Stock a enviar:', repuestoData.stock);

    this.repuestosService.createRepuestoMarca(repuestoData).subscribe({
      next: (response) => {
        console.log('Respuesta del servidor:', response);
        this.saving = false;
        this.showSuccessToast('Repuesto registrado exitosamente');
        this.resetForm();
      },
      error: (error) => {
        console.error('Error guardando repuesto:', error);
        this.saving = false;
        this.error = 'Error al guardar el repuesto. Por favor, inténtalo de nuevo.';
        this.showErrorToast('Error al guardar el repuesto');
      }
    });
  }

  resetForm() {
    this.repuestoData = {
      nombre: '',
      descripcion: '',
      precio: 0,
      precio_mayor: 0,
      precio_cliente: 0,
      tipo_repuesto_id: 0,
      marca_id: 0,
      stock: 0
    };
    this.selectedTipoRepuesto = '';
    this.selectedMarca = '';
    this.marcas = [];
  }

  showSuccessToast(message: string) {
    this.toastMessage = message;
    this.toastColor = 'success';
    this.showToast = true;
  }

  showErrorToast(message: string) {
    this.toastMessage = message;
    this.toastColor = 'danger';
    this.showToast = true;
  }

  onToastDidDismiss() {
    this.showToast = false;
  }
}
