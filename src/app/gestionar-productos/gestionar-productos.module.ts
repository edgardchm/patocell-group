import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { HttpClientModule } from '@angular/common/http';

import { GestionarProductosRoutingModule } from './gestionar-productos-routing.module';
import { GestionarProductosComponent } from './gestionar-productos.component';
import { ProductoFormComponent } from './producto-form/producto-form.component';
import { StockModalComponent } from './stock-modal/stock-modal.component';

import { ProductosService } from '../services/productos.service';

@NgModule({
  declarations: [
    GestionarProductosComponent,
    ProductoFormComponent,
    StockModalComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    HttpClientModule,
    GestionarProductosRoutingModule
  ],
  providers: [
    ProductosService
  ],
  exports: [
    GestionarProductosComponent,
    ProductoFormComponent,
    StockModalComponent
  ]
})
export class GestionarProductosModule { }
