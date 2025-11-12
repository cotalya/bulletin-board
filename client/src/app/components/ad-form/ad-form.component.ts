import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AdsService } from '../../services/ads.service';
import { Ad } from '../../models/ad';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ad-form.component.html',
  styleUrls: ['./ad-form.component.css']
})
export class AdFormComponent {
  private svc = inject(AdsService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  model: Ad = {
    title: '',
    description: '',
    category: '',
    price: 0,
    image:'',
    ownerId: localStorage.getItem('userId') || 'demoUser',
    latitude: undefined,
    longitude: undefined

  };

  isEdit = false;
  id: string | null = null;

  ngOnInit() {
    
    this.id = this.route.snapshot.paramMap.get('id');
    if (this.id) {
      this.isEdit = true;
      this.svc.get(this.id).subscribe({
        next: (data) => (this.model = data),
        error: (err) => console.error('Error loading ad for edit:', err)
      });
    }
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.model.image = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  detectLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        this.model.latitude = pos.coords.latitude;
        this.model.longitude = pos.coords.longitude;
        alert(`Location set: ${this.model.latitude}, ${this.model.longitude}`);
      },
      (err) => {
        console.error('Geolocation error:', err);
        alert('Unable to detect location. Please allow location access.');
      }
    );
  } else {
    alert('Geolocation not supported by your browser.');
  }
}


  save() {
    this.model.ownerId = localStorage.getItem('userId') || 'demoUser';

    if (this.isEdit && this.id) {
  
      this.svc.update(this.id, this.model).subscribe({
        next: () => {
          alert('Ad updated successfully!');
          this.router.navigate(['/']);
        },
        error: (err) => console.error('Error updating ad:', err)
      });
    } else {

      this.svc.create(this.model).subscribe({
        next: () => {
          alert('Ad created successfully!');
          this.router.navigate(['/']);
        },
        error: (err) => console.error('Error creating ad:', err)
      });
    }
  }
}
