import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { IngresoRepuestosComponent } from './ingreso-repuestos.component';

describe('IngresoRepuestosComponent', () => {
  let component: IngresoRepuestosComponent;
  let fixture: ComponentFixture<IngresoRepuestosComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [IngresoRepuestosComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(IngresoRepuestosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
