import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FreshnessBadge } from './freshness-badge.component';
import { CommonModule } from '@angular/common';

describe('FreshnessBadge', () => {
  let fixture: ComponentFixture<FreshnessBadge>;
  let component: FreshnessBadge;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FreshnessBadge, CommonModule],
    }).compileComponents();
    fixture = TestBed.createComponent(FreshnessBadge);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => { expect(component).toBeTruthy(); });
});
