import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VramCalculatorComponent } from './vram-calculator.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ReactiveFormsModule } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('VramCalculatorComponent', () => {
  let fixture: ComponentFixture<VramCalculatorComponent>;
  let component: VramCalculatorComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VramCalculatorComponent, MatFormFieldModule, MatInputModule, MatSelectModule, ReactiveFormsModule, NoopAnimationsModule],
    }).compileComponents();
    fixture = TestBed.createComponent(VramCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => { expect(component).toBeTruthy(); });
});
