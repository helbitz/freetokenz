import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { ToolsComponent } from './tools.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { StatusBadge } from '../../../shared/components/status-badge.component';
import { FreshnessBadge } from '../../../shared/components/freshness-badge.component';

describe('ToolsComponent', () => {
  let fixture: ComponentFixture<ToolsComponent>;
  let component: ToolsComponent;

  beforeEach(async () => {
    const activatedRouteMock = {
      snapshot: { paramMap: new Map() },
      params: { subscribe: () => {} }
    } as unknown as ActivatedRoute;
    await TestBed.configureTestingModule({
      imports: [
        ToolsComponent,
        CommonModule,
        FormsModule,
        RouterLink,
        MatButtonModule,
        MatIconModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        StatusBadge,
        FreshnessBadge,
      ],
      providers: [{ provide: ActivatedRoute, useValue: activatedRouteMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(ToolsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have a search query signal', () => {
    expect(component.query()).toBe('');
    component.query.set('test');
    expect(component.query()).toBe('test');
  });

  it('should load tools on init', () => {
    expect(component.loading()).toBeFalsy();
    expect(component.groups().length).toBeGreaterThan(0);
  });

  it('should have at least one category group', () => {
    const groups = component.groups();
    expect(groups.length).toBeGreaterThan(0);
    expect(groups[0].name).toBeTruthy();
    expect(groups[0].tools.length).toBeGreaterThan(0);
  });

  it('should have Developer Tools category', () => {
    const groups = component.groups();
    const devTools = groups.find(g => g.name === 'Developer Tools');
    expect(devTools).toBeTruthy();
    expect(devTools?.tools.length).toBeGreaterThan(0);
  });

  it('should have AI Agents category', () => {
    const groups = component.groups();
    const agents = groups.find(g => g.name === 'AI Agents');
    expect(agents).toBeTruthy();
  });

  it('should have Benchmarks & Eval category', () => {
    const groups = component.groups();
    const evals = groups.find(g => g.name === 'Benchmarks & Eval');
    expect(evals).toBeTruthy();
  });

  it('should render category groups', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const headings = compiled.querySelectorAll('h2');
    expect(headings.length).toBeGreaterThan(0);
    expect(headings[0].textContent).toBeTruthy();
  });

  it('should not be loading by default', () => {
    expect(component.loading()).toBeFalsy();
  });

  it('should have no error by default', () => {
    expect(component.error()).toBe('');
  });
});
