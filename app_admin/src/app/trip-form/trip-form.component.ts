import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TripDataService } from '../services/trip-data.service';
import { Trip } from '../models/trip';
@Component({selector:'app-trip-form',standalone:true,imports:[CommonModule,FormsModule,RouterLink],templateUrl:'./trip-form.component.html'})
export class TripFormComponent implements OnInit {
 code = ''; error = ''; saved = false; busy = false; loading = false;
 trip: Trip = {code:'',name:'',length:'',start:'',resort:'',perPerson:'',image:'/images/reef1.jpg',description:''};
 constructor(private route:ActivatedRoute, private service:TripDataService){}
 ngOnInit(){this.code=this.route.snapshot.paramMap.get('code') || ''; if(this.code){this.loading=true;this.service.getTrip(this.code).subscribe({next:t=>{this.trip={...t,start:t.start.slice(0,10)};this.loading=false;},error:()=>{this.error='Unable to load trip.';this.loading=false;}});}}
 save(){this.busy=true;this.error='';const data={...this.trip};const request=this.code?this.service.updateTrip(this.code,data):this.service.addTrip(data);request.subscribe({next:t=>{this.trip={...t,start:t.start.slice(0,10)};this.saved=true;this.busy=false;},error:e=>{this.error=e.error?.message || 'Unable to save trip.';this.busy=false;}});}
}
