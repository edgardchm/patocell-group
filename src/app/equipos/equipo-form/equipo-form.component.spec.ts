import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { EquipoFormComponent } from './equipo-form.component';

describe('EquipoFormComponent', () => {
  let component: EquipoFormComponent;
  let fixture: ComponentFixture<EquipoFormComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [EquipoFormComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EquipoFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
