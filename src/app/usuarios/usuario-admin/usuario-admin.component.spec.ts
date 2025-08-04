import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { UsuarioAdminComponent } from './usuario-admin.component';

describe('UsuarioAdminComponent', () => {
  let component: UsuarioAdminComponent;
  let fixture: ComponentFixture<UsuarioAdminComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [UsuarioAdminComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UsuarioAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
