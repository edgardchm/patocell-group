import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { IonicModule, AlertController, ToastController, ModalController, ActionSheetController } from '@ionic/angular';
import { UsuariosService, Usuario, UsuarioCreate, UsuarioUpdate } from '../../services/usuarios.service';
import { HeaderComponent } from '../../components/header/header.component';

@Component({
  selector: 'app-usuario-admin',
  templateUrl: './usuario-admin.component.html',
  styleUrls: ['./usuario-admin.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonicModule,
    FormsModule,
    ReactiveFormsModule,
    HeaderComponent
  ]
})
export class UsuarioAdminComponent implements OnInit {
  usuarios: Usuario[] = [];
  loading = false;
  showCreateForm = false;
  showEditForm = false;
  selectedUsuario: Usuario | null = null;
  
  createForm: FormGroup;
  editForm: FormGroup;
  
  roles = ['admin', 'vendedor', 'tecnico'];
  
  searchTerm = '';
  filteredUsuarios: Usuario[] = [];

  // Propiedades computadas para estadísticas
  get totalUsuarios(): number {
    return this.filteredUsuarios.length;
  }

  get totalAdmins(): number {
    return this.filteredUsuarios.filter(u => u.rol === 'admin').length;
  }

  get totalVendedores(): number {
    return this.filteredUsuarios.filter(u => u.rol === 'vendedor').length;
  }

  get totalTecnicos(): number {
    return this.filteredUsuarios.filter(u => u.rol === 'tecnico').length;
  }

  get totalVentas(): number {
    return this.filteredUsuarios.filter(u => u.rol === 'ventas').length;
  }

  get totalUsuariosGenericos(): number {
    return this.filteredUsuarios.filter(u => u.rol === 'usuario').length;
  }

  // Propiedades para detectar filtros activos
  get isFilteredByAdmin(): boolean {
    if (this.filteredUsuarios.length === 0 || this.filteredUsuarios.length === this.usuarios.length) {
      return false;
    }
    return this.filteredUsuarios.every(u => u.rol === 'admin');
  }

  get isFilteredByVendedor(): boolean {
    if (this.filteredUsuarios.length === 0 || this.filteredUsuarios.length === this.usuarios.length) {
      return false;
    }
    return this.filteredUsuarios.every(u => u.rol === 'vendedor');
  }

  get isFilteredByTecnico(): boolean {
    if (this.filteredUsuarios.length === 0 || this.filteredUsuarios.length === this.usuarios.length) {
      return false;
    }
    return this.filteredUsuarios.every(u => u.rol === 'tecnico');
  }

  get isFilteredByVentas(): boolean {
    if (this.filteredUsuarios.length === 0 || this.filteredUsuarios.length === this.usuarios.length) {
      return false;
    }
    return this.filteredUsuarios.every(u => u.rol === 'ventas');
  }

  get isFilteredByUsuario(): boolean {
    if (this.filteredUsuarios.length === 0 || this.filteredUsuarios.length === this.usuarios.length) {
      return false;
    }
    return this.filteredUsuarios.every(u => u.rol === 'usuario');
  }

  get isShowingAll(): boolean {
    return this.filteredUsuarios.length === this.usuarios.length;
  }

  constructor(
    private usuariosService: UsuariosService,
    private formBuilder: FormBuilder,
    private alertController: AlertController,
    private toastController: ToastController,
    private modalController: ModalController,
    private actionSheetController: ActionSheetController
  ) {
    this.createForm = this.formBuilder.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rol: ['ventas', Validators.required]
    });

    this.editForm = this.formBuilder.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      rol: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.loadUsuarios();
  }

  /**
   * Selecciona un usuario
   */
  selectUsuario(usuario: Usuario) {
    this.selectedUsuario = usuario;
  }

  /**
   * Carga todos los usuarios
   */
  loadUsuarios() {
    this.loading = true;
    this.usuariosService.getUsuarios().subscribe({
      next: (usuarios) => {
        this.usuarios = usuarios;
        this.filteredUsuarios = usuarios;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al cargar usuarios:', error);
        this.showToast('Error al cargar usuarios', 'danger');
        this.loading = false;
      }
    });
  }

  /**
   * Filtra usuarios por término de búsqueda
   */
  filterUsuarios() {
    if (!this.searchTerm.trim()) {
      this.filteredUsuarios = this.usuarios;
    } else {
      this.filteredUsuarios = this.usuarios.filter(usuario =>
        usuario.nombre.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        usuario.email.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        usuario.rol.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    }
  }

  /**
   * Filtra usuarios por rol específico
   */
  filterByRol(rol: string) {
    if (rol === 'todos') {
      this.filteredUsuarios = this.usuarios;
    } else {
      this.filteredUsuarios = this.usuarios.filter(usuario => usuario.rol === rol);
    }
    this.searchTerm = ''; // Limpiar búsqueda cuando se filtra por rol
  }

  /**
   * Obtiene el título de la lista según el filtro activo
   */
  getListTitle(): string {
    if (this.filteredUsuarios.length === this.usuarios.length) {
      return 'Todos los Usuarios';
    }
    
    if (this.filteredUsuarios.length > 0) {
      const rol = this.filteredUsuarios[0].rol;
      switch (rol) {
        case 'admin': return 'Administradores';
        case 'vendedor': return 'Vendedores';
        case 'tecnico': return 'Técnicos';
        case 'ventas': return 'Usuarios de Ventas';
        case 'usuario': return 'Usuarios Generales';
        default: return 'Usuarios Filtrados';
      }
    }
    
    return 'Usuarios';
  }

  /**
   * Muestra el formulario de creación
   */
  showCreateUsuarioForm() {
    this.createForm.reset({
      rol: 'ventas'
    });
    this.showCreateForm = true;
    this.showEditForm = false;
  }

  /**
   * Crea un nuevo usuario
   */
  createUsuario() {
    if (this.createForm.valid) {
      const usuarioData: UsuarioCreate = this.createForm.value;
      
      this.usuariosService.createUsuario(usuarioData).subscribe({
        next: (usuario) => {
          this.showToast('Usuario creado exitosamente', 'success');
          this.showCreateForm = false;
          this.createForm.reset();
          this.loadUsuarios();
        },
        error: (error) => {
          console.error('Error al crear usuario:', error);
          this.showToast('Error al crear usuario', 'danger');
        }
      });
    }
  }

  /**
   * Muestra el formulario de edición
   */
  showEditUsuarioForm(usuario: Usuario) {
    this.selectedUsuario = usuario;
    this.editForm.patchValue({
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol
    });
    this.showEditForm = true;
    this.showCreateForm = false;
  }

  /**
   * Actualiza un usuario
   */
  updateUsuario() {
    if (this.editForm.valid && this.selectedUsuario) {
      const usuarioData: UsuarioUpdate = this.editForm.value;
      
      this.usuariosService.updateUsuario(this.selectedUsuario.id!, usuarioData).subscribe({
        next: (usuario) => {
          this.showToast('Usuario actualizado exitosamente', 'success');
          this.showEditForm = false;
          this.selectedUsuario = null;
          this.editForm.reset();
          this.loadUsuarios();
        },
        error: (error) => {
          console.error('Error al actualizar usuario:', error);
          this.showToast('Error al actualizar usuario', 'danger');
        }
      });
    }
  }

  /**
   * Muestra opciones de acción para un usuario
   */
  async showUsuarioOptions(usuario: Usuario) {
    const actionSheet = await this.actionSheetController.create({
      header: `Opciones para ${usuario.nombre}`,
      buttons: [
        {
          text: 'Editar',
          icon: 'create-outline',
          handler: () => {
            this.showEditUsuarioForm(usuario);
          }
        },
        {
          text: 'Cambiar Rol',
          icon: 'shield-outline',
          handler: () => {
            this.showChangeRolAlert(usuario);
          }
        },
        {
          text: 'Eliminar',
          icon: 'trash-outline',
          role: 'destructive',
          handler: () => {
            this.showDeleteConfirm(usuario);
          }
        },
        {
          text: 'Cancelar',
          role: 'cancel'
        }
      ]
    });
    await actionSheet.present();
  }

  /**
   * Muestra alerta para cambiar rol
   */
  async showChangeRolAlert(usuario: Usuario) {
    const alert = await this.alertController.create({
      header: 'Cambiar Rol',
      message: `Selecciona el nuevo rol para ${usuario.nombre}`,
      inputs: this.roles.map(rol => ({
        type: 'radio',
        label: rol.charAt(0).toUpperCase() + rol.slice(1),
        value: rol,
        checked: rol === usuario.rol
      })),
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Cambiar',
          handler: (rol) => {
            if (rol) {
              this.changeUsuarioRol(usuario.id!, rol);
            }
          }
        }
      ]
    });
    await alert.present();
  }

  /**
   * Cambia el rol de un usuario
   */
  changeUsuarioRol(id: number, rol: string) {
    this.usuariosService.updateUsuarioRol(id, rol as any).subscribe({
      next: (usuario) => {
        this.showToast(`Rol cambiado a ${rol} exitosamente`, 'success');
        this.loadUsuarios();
      },
      error: (error) => {
        console.error('Error al cambiar rol:', error);
        this.showToast('Error al cambiar rol', 'danger');
      }
    });
  }

  /**
   * Muestra confirmación para eliminar
   */
  async showDeleteConfirm(usuario: Usuario) {
    const alert = await this.alertController.create({
      header: 'Confirmar Eliminación',
      message: `¿Estás seguro de que quieres eliminar a ${usuario.nombre}? Esta acción no se puede deshacer.`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.deleteUsuario(usuario.id!);
          }
        }
      ]
    });
    await alert.present();
  }

  /**
   * Elimina un usuario
   */
  deleteUsuario(id: number) {
    this.usuariosService.deleteUsuario(id).subscribe({
      next: () => {
        this.showToast('Usuario eliminado exitosamente', 'success');
        this.loadUsuarios();
      },
      error: (error) => {
        console.error('Error al eliminar usuario:', error);
        this.showToast('Error al eliminar usuario', 'danger');
      }
    });
  }

  /**
   * Cancela la operación actual
   */
  cancelOperation() {
    this.showCreateForm = false;
    this.showEditForm = false;
    this.selectedUsuario = null;
    this.createForm.reset();
    this.editForm.reset();
  }

  /**
   * Muestra un toast
   */
  async showToast(message: string, color: string = 'primary') {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color,
      position: 'bottom',
      cssClass: 'toast-above-footer'
    });
    await toast.present();
  }

  /**
   * Obtiene el color del rol
   */
  getRolColor(rol: string): string {
    return this.usuariosService.getRolColor(rol);
  }

  /**
   * Obtiene el icono del rol
   */
  getRolIcon(rol: string): string {
    return this.usuariosService.getRolIcon(rol);
  }
}
