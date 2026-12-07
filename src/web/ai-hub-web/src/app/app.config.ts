import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

import { routes } from './app.routes';
import { environment } from '../environments/environment';
import { apiBaseInterceptor } from './core/api-base.interceptor';
import { apiErrorInterceptor } from './core/api-error.interceptor';
import { credentialsInterceptor } from './core/credentials.interceptor';
import { demoApiInterceptor } from './core/demo/demo-api.interceptor';
import { PageTitleService } from './core/page-title.service';
import { TransferStateService } from './core/transfer-state.service';
import { SignalRService } from './core/signalr.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding(), withInMemoryScrolling({ scrollPositionRestoration: 'enabled' })),
    provideAnimationsAsync(),
    provideHttpClient(
      withFetch(),
      withInterceptors([
        apiBaseInterceptor,
        credentialsInterceptor,
        apiErrorInterceptor,
        ...(environment.demo ? [demoApiInterceptor] : []),
      ])
    ),
    // The prerendered demo HTML is hydrated by the browser bundle.
    provideClientHydration(withEventReplay()),
    PageTitleService,
    TransferStateService,
    SignalRService,
  ]
};
