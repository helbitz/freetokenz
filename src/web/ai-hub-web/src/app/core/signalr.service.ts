import { Injectable, OnDestroy, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HubConnection, HubConnectionBuilder } from '@microsoft/signalr';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from '../../environments/environment';

/// <summary>
/// SignalR client for real-time alert delivery (IDEA §14/§62).
///
/// The hub lives on the API server, so the URL must be absolute
/// (environment.apiOrigin) — a relative URL would hit the Angular origin.
/// Connection is lazy and browser-only: never open sockets during SSR/prerender.
/// The server-side AlertHub pushes the "ReceiveAlert" event — the event name
/// here must match it exactly.
/// </summary>
@Injectable({ providedIn: 'root' })
export class SignalRService implements OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private hubConnection?: HubConnection;
  private readonly connectionState = new BehaviorSubject<boolean>(false);

  readonly connected$: Observable<boolean> = this.connectionState.asObservable();

  connect(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    // Static demo deployments have no hub; skip the socket entirely.
    if (environment.demo) return;
    if (this.hubConnection) return; // already connecting/connected — no duplicates

    try {
      this.hubConnection = new HubConnectionBuilder()
        // The hub requires a session ([Authorize] server-side) — carry the cookie.
        .withUrl(`${environment.apiOrigin}/hubs/alerts`, { withCredentials: true })
        .withAutomaticReconnect()
        .build();

      this.hubConnection.onreconnecting(() => this.connectionState.next(false));
      this.hubConnection.onclose(() => this.connectionState.next(false));

      // Must match AlertHub.cs: SendAsync("ReceiveAlert", payload)
      this.hubConnection.on('ReceiveAlert', (payload: string) => {
        this.alerts.next(payload);
      });

      this.hubConnection.start().then(
        () => this.connectionState.next(true),
        () => this.connectionState.next(false),
      );
    } catch {
      this.connectionState.next(false);
    }
  }

  private readonly alerts = new BehaviorSubject<string>('');
  readonly alerts$: Observable<string> = this.alerts.asObservable();

  async joinGroup(groupName: string): Promise<void> {
    if (this.hubConnection?.state === 'Connected') {
      await this.hubConnection.invoke('JoinUserGroup', groupName);
    }
  }

  async leaveGroup(groupName: string): Promise<void> {
    if (this.hubConnection?.state === 'Connected') {
      await this.hubConnection.invoke('LeaveUserGroup', groupName);
    }
  }

  ngOnDestroy(): void {
    void this.hubConnection?.stop();
  }
}
