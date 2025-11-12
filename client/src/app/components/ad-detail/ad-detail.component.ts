import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AdsService } from '../../services/ads.service';
import { Ad } from '../../models/ad';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './ad-detail.component.html',
  styleUrls: ['./ad-detail.component.css']
})
export class AdDetailComponent {
  private route = inject(ActivatedRoute);
  private svc = inject(AdsService);
  private router = inject(Router);

  ad?: Ad;

  constructor() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.svc.get(id).subscribe({
        next: (a) => (this.ad = a),
        error: (err) => console.error('Error loading ad:', err)
      });
    }
  }

  userId(): string {
    return localStorage.getItem('userId') || '';
  }

  delete(): void {
    if (!this.ad?.id) return;
    if (!confirm('Are you sure you want to delete this ad?')) return;

    this.svc.delete(this.ad.id).subscribe({
      next: () => {
        alert('Ad deleted successfully');
        this.router.navigate(['/']);
      },
      error: (err) => {
        console.error('Error deleting ad:', err);
        alert('Failed to delete ad.');
      }
    });
  }
}
