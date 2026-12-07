import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { AgentsComponent } from './agents.component';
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

describe('AgentsComponent', () => {
  let fixture: ComponentFixture<AgentsComponent>;
  let component: AgentsComponent;

  beforeEach(async () => {
    const activatedRouteMock = {
      snapshot: { paramMap: new Map() },
      params: { subscribe: () => {} }
    } as unknown as ActivatedRoute;
    await TestBed.configureTestingModule({
      imports: [
        AgentsComponent,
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

    fixture = TestBed.createComponent(AgentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have search query signal', () => {
    expect(component.query()).toBe('');
    component.query.update(prev => prev + 'coding agent');
    expect(component.query()).toBe('coding agent');
  });

  it('should load agents on init', () => {
    expect(component.loading()).toBeFalsy();
    expect(component.groups().length).toBeGreaterThan(0);
  });

  it('should have at least one category', () => {
    const groups = component.groups();
    expect(groups.length).toBeGreaterThan(0);
  });

  it('should have Coding Agents category', () => {
    const groups = component.groups();
    const coding = groups.find(g => g.name === 'Coding Agents');
    expect(coding).toBeTruthy();
  });

  it('should have Multi-Agent Frameworks category', () => {
    const groups = component.groups();
    const frameworks = groups.find(g => g.name === 'Multi-Agent Frameworks');
    expect(frameworks).toBeTruthy();
  });

  it('should have AI Tools category', () => {
    const groups = component.groups();
    const tools = groups.find(g => g.name === 'Agentic Workflows / RAG');
    expect(tools).toBeTruthy();
  });

  it('should render agent cards', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const cards = compiled.querySelectorAll('.card');
    expect(cards.length).toBeGreaterThan(0);
  });

  it('should have no error', () => {
    expect(component.error()).toBe('');
  });

  it('should not be loading', () => {
    expect(component.loading()).toBeFalsy();
  });
});
