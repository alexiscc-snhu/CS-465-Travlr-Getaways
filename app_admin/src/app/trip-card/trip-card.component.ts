import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthenticationService } from '../services/authentication.service';
import { Trip } from '../models/trip';
@Component({selector:'app-trip-card',standalone:true,imports:[CommonModule,RouterLink],templateUrl:'./trip-card.component.html'})
export class TripCardComponent { constructor(public auth: AuthenticationService) {} @Input({required:true}) trip!:Trip; @Output() remove=new EventEmitter<string>(); }
