import { Injectable, signal } from '@angular/core';
import { Observable, of, delay, map } from 'rxjs';

export interface AlertRule {
  id: string;
  type: 'free-tier' | 'model' | 'price';
  title: string;
  description: string;
  providerSlug?: string;
  modelSlug?: string;
  condition?: string;
  threshold?: number;
  current?: number;
  active: boolean;
  createdAt: string;
  lastChecked: string;
}

export interface AlertNotification {
  id: string;
  type: 'free-tier' | 'model' | 'price';
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'critical';
  providerSlug?: string;
  modelSlug?: string;
  triggeredAt: string;
  read: boolean;
}

@Injectable({ providedIn: 'root' })
export class AlertService {
  private alerts = signal<AlertNotification[]>([
    {
      id: 'alert-1',
      type: 'free-tier',
      title: 'OpenAI free tier eligibility changed',
      message: 'OpenAI now requires phone verification for free tier access.',
      severity: 'warning',
      providerSlug: 'openai',
      triggeredAt: '2 days ago',
      read: false
    },
    {
      id: 'alert-2',
      type: 'model',
      title: 'Qwen 2.5 72B price increased',
      message: 'Price went from $0.44 to $0.59 per 1M output tokens.',
      severity: 'info',
      modelSlug: 'qwen2.5-72b',
      providerSlug: 'alibaba',
      triggeredAt: '5 days ago',
      read: true
    },
    {
      id: 'alert-3',
      type: 'price',
      title: 'GPT-4o mini dropped below $0.15',
      message: 'Input price decreased to $0.13 per 1M tokens.',
      severity: 'info',
      modelSlug: 'gpt-4o-mini',
      providerSlug: 'openai',
      triggeredAt: '1 day ago',
      read: false
    },
    {
      id: 'alert-4',
      type: 'free-tier',
      title: 'Gemini 2.0 Flash free tier expanded',
      message: 'Free tier now includes 15 req/sec and 1M tokens/day.',
      severity: 'info',
      providerSlug: 'google',
      triggeredAt: '3 days ago',
      read: false
    },
    {
      id: 'alert-5',
      type: 'model',
      title: 'Claude 3.5 Haiku availability restored',
      message: 'After 3 days of intermittent availability, the model is back.',
      severity: 'critical',
      modelSlug: 'claude-3-5-haiku',
      providerSlug: 'anthropic',
      triggeredAt: '12 hours ago',
      read: false
    }
  ]);

  getAlerts(): Observable<AlertNotification[]> {
    return of(this.alerts()).pipe(delay(0));
  }

  acknowledgeAlert(id: string): Observable<{ success: boolean }> {
    let updated = false;
    this.alerts.update(alerts => alerts.map(a => {
      if (a.id === id) { updated = true; return { ...a, read: true }; }
      return a;
    }));
    return of({ success: updated });
  }
}
