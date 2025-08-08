import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ScannerComponent } from './scanner.component';

describe('ScannerComponent', () => {
  let component: ScannerComponent;
  let fixture: ComponentFixture<ScannerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScannerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ScannerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with default values', () => {
    expect(component.scanning).toBeFalse();
    expect(component.loading).toBeFalse();
    expect(component.producto).toBeNull();
    expect(component.error).toBe('');
    expect(component.scanTimer).toBe(30);
  });

  it('should start timer when startScan is called', () => {
    spyOn(component, 'startTimer');
    component.startScan();
    expect(component.startTimer).toHaveBeenCalled();
  });

  it('should stop timer when stopScan is called', () => {
    spyOn(component, 'stopTimer');
    component.stopScan();
    expect(component.stopTimer).toHaveBeenCalled();
    expect(component.scanning).toBeFalse();
  });

  it('should show error message', () => {
    const message = 'Test error message';
    component.showError(message);
    expect(component.error).toBe(message);
    expect(component.alertMessage).toBe(message);
    expect(component.showAlert).toBeTrue();
  });

  it('should show success message', () => {
    const message = 'Test success message';
    component.showSuccess(message);
    expect(component.toastMessage).toBe(message);
    expect(component.showToast).toBeTrue();
  });

  it('should dismiss alert', () => {
    component.showAlert = true;
    component.dismissAlert();
    expect(component.showAlert).toBeFalse();
  });

  it('should dismiss toast', () => {
    component.showToast = true;
    component.dismissToast();
    expect(component.showToast).toBeFalse();
  });

  it('should get display price correctly', () => {
    const producto = {
      id: '1',
      name: 'Test Product',
      brand: 'Test Brand',
      brandLogo: 'test.png',
      type: 'Test Type',
      sku: '123456',
      stock: 10,
      price: 100,
      priceMayor: 80
    };

    const displayPrice = component.getDisplayPrice(producto);
    expect(displayPrice).toBe('80'); // Should return priceMayor when available
  });

  it('should handle image error', () => {
    const event = {
      target: {
        src: 'invalid-image.png'
      }
    };
    
    component.onImageError(event);
    expect(event.target.src).toBe('assets/marcas/default.svg');
  });
}); 