import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';
import { jwtInterceptor } from './app/utils/jwt.interceptor';
bootstrapApplication(AppComponent, {providers:[provideHttpClient(withInterceptors([jwtInterceptor])), provideRouter(routes)]}).catch(console.error);
