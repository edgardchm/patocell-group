import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { VentaNuevaComponent } from './venta-nueva.component';

describe('VentaNuevaComponent', () => {
  let component: VentaNuevaComponent;
  let fixture: ComponentFixture<VentaNuevaComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [VentaNuevaComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(VentaNuevaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
