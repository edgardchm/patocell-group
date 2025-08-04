import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { BoletaPreviewComponent } from './boleta-preview.component';

describe('BoletaPreviewComponent', () => {
  let component: BoletaPreviewComponent;
  let fixture: ComponentFixture<BoletaPreviewComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [BoletaPreviewComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BoletaPreviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
