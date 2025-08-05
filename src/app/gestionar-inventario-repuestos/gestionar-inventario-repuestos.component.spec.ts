import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { GestionarInventarioRepuestosComponent } from './gestionar-inventario-repuestos.component';

describe('GestionarInventarioRepuestosComponent', () => {
  let component: GestionarInventarioRepuestosComponent;
  let fixture: ComponentFixture<GestionarInventarioRepuestosComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ GestionarInventarioRepuestosComponent ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(GestionarInventarioRepuestosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
