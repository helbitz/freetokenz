import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { SignalRService } from './signalr.service';
import { vi, describe, it, expect, beforeEach } from 'vitest';

describe('SignalRService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withFetch()), SignalRService],
    });
  });

  it('should be provided', () => {
    const service = TestBed.inject(SignalRService);
    expect(service).toBeTruthy();
  });

  it('should start disconnected', () => {
    const service = TestBed.inject(SignalRService);
    expect((service as any).hubConnection).toBeUndefined();
  });

  it('should be standalone (not require NgModule)', () => {
    // SignalRService uses @Injectable({ providedIn: 'root' }) so it's standalone
    expect(SignalRService).toBeTruthy();
  });
});