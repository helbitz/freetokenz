import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { SectionPlaceholder } from './section-placeholder.component';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

describe('SectionPlaceholder', () => {
  let fixture: ComponentFixture<SectionPlaceholder>;
  let component: SectionPlaceholder;

  beforeEach(async () => {
    const activatedRouteMock = {
      snapshot: { paramMap: new Map() },
      params: { subscribe: () => {} }
    } as unknown as ActivatedRoute;
    await TestBed.configureTestingModule({
      imports: [SectionPlaceholder, MatIconModule, RouterLink],
      providers: [{ provide: ActivatedRoute, useValue: activatedRouteMock }],
    }).compileComponents();
    fixture = TestBed.createComponent(SectionPlaceholder);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => { expect(component).toBeTruthy(); });
  it('should render title and construction note', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Planned for a later phase');
  });
});
