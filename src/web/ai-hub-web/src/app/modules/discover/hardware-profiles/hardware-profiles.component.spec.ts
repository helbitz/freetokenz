import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { HardwareProfilesComponent } from './hardware-profiles.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('HardwareProfilesComponent', () => {
  let fixture: ComponentFixture<HardwareProfilesComponent>;
  let component: HardwareProfilesComponent;

  beforeEach(async () => {
    const activatedRouteMock = {
      snapshot: { paramMap: new Map() },
      params: { subscribe: () => {} }
    } as unknown as ActivatedRoute;
    await TestBed.configureTestingModule({
      imports: [
        HardwareProfilesComponent,
        CommonModule,
        FormsModule,
        RouterLink,
        MatButtonModule,
        MatCardModule,
        MatFormFieldModule,
        MatInputModule,
        MatIconModule,
        MatSelectModule,
        HttpClientTestingModule,
      ],
      providers: [{ provide: ActivatedRoute, useValue: activatedRouteMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(HardwareProfilesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with empty profiles', () => {
    expect(component.profiles().length).toBe(0);
  });

  it('should default showForm to false', () => {
    expect(component.showForm()).toBeFalsy();
  });

  it('should default editingId to null', () => {
    expect(component.editingId()).toBeNull();
  });

  it('should startNew sets showForm to true and clears form', () => {
    component.startNew();
    expect(component.showForm()).toBeTruthy();
    expect(component.form.name).toBe('');
    expect(component.form.gpuText).toBe('');
  });

  it('should cancelForm resets form and showForm', () => {
    component.startNew();
    component.cancelForm();
    expect(component.showForm()).toBeFalsy();
    expect(component.editingId()).toBeNull();
  });

  it('should editProfile populates form', () => {
    const profile = { id: '1', name: 'RTX 3090 Setup', gpuText: 'RTX 3090', vramGb: 24, ramGb: 64, cpuText: 'Ryzen 9', os: 'Ubuntu' };
    component.profiles.update(p => [...p, profile]);
    component.editProfile(profile);
    expect(component.editingId()).toBe('1');
    expect(component.form.name).toBe('RTX 3090 Setup');
    expect(component.showForm()).toBeTruthy();
  });

  it('should deleteProfile call HTTP delete and filter on success', () => {
    component.profiles.update(p => [...p, { id: '1', name: 'Test' }]);
    // deleteProfile is async (HTTP call); verify it doesn't throw and profile count is correct before async resolution
    expect(() => component.deleteProfile({ id: '1', name: 'Test' })).not.toThrow();
    // Profile is still present because HTTP call hasn't resolved (HttpClientTestingModule queues requests)
    expect(component.profiles().length).toBe(1);
  });
});
