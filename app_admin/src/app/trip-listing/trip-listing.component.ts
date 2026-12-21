import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TripCardComponent } from '../trip-card/trip-card.component';
import { TripDataService } from '../services/trip-data.service';
import { AuthenticationService } from '../services/authentication.service';
import { Trip } from '../models/trip';
@Component({selector:'app-trip-listing',standalone:true,imports:[CommonModule,RouterLink,TripCardComponent],templateUrl:'./trip-listing.component.html'})
export class TripListingComponent implements OnInit {
 trips: Trip[] = []; error = ''; loading = true;
 constructor(private service: TripDataService, public auth: AuthenticationService) {}
 ngOnInit(){this.load();}
 load(){this.service.getTrips().subscribe({next:trips=>{this.trips=trips;this.loading=false;},error:()=>{this.error='Unable to load trips.';this.loading=false;}});}
 remove(code:string){if(!this.auth.isLoggedIn()) return; if(!confirm('Delete this trip?')) return; this.service.deleteTrip(code).subscribe({next:()=>this.load(),error:()=>this.error='Unable to delete trip.'});}
}
