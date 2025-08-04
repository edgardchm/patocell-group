import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { VentaHistorialComponent } from './venta-historial.component';

describe('VentaHistorialComponent', () => {
  let component: VentaHistorialComponent;
  let fixture: ComponentFixture<VentaHistorialComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [VentaHistorialComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(VentaHistorialComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
