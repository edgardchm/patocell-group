import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { GestionarProductosComponent } from './gestionar-productos.component';

const routes: Routes = [
  {
    path: '',
    component: GestionarProductosComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GestionarProductosRoutingModule { }
