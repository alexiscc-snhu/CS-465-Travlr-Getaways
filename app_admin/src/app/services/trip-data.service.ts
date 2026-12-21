import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';
import { Trip } from '../models/trip';
import { User } from '../models/user';
import { AuthResponse } from '../models/auth-response';
@Injectable({providedIn:'root'})
export class TripDataService {
  private url = '/api/trips';
  constructor(private http: HttpClient) {}
  login(user: User, password: string) { return this.http.post<AuthResponse>('/api/login', {email: user.email, password}); }
  register(user: User, password: string) { return this.http.post<AuthResponse>('/api/register', {...user, password}); }
  getTrips() { return this.http.get<Trip[]>(this.url); }
  getTrip(code: string) { return this.http.get<Trip[]>(`${this.url}/${encodeURIComponent(code)}`).pipe(map(trips => trips[0])); }
  addTrip(trip: Trip) { return this.http.post<Trip>(this.url, trip); }
  updateTrip(code: string, trip: Trip) { return this.http.put<Trip>(`${this.url}/${encodeURIComponent(code)}`, trip); }
  deleteTrip(code: string) { return this.http.delete<void>(`${this.url}/${encodeURIComponent(code)}`); }
}
