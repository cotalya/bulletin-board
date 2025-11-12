import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AdsService } from '../../services/ads.service';
import { Ad } from '../../models/ad';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './ad-list.component.html',
  styleUrls: ['./ad-list.component.css']
})
export class AdListComponent {
  private svc = inject(AdsService);

  ads: Ad[] = [];
  filtered: Ad[] = [];
  query: string = '';
  category = '';

  ngOnInit() {
    this.svc.getAll().subscribe({
      next: (data) => {
        this.ads = data;
        this.filtered = [...data];
      },
      error: (err) => console.error('Error loading ads:', err)
    });
  }

 
  filter() {
    const q = this.query.toLowerCase();
    const cat = this.category.trim().toLowerCase();
    
    this.filtered = this.ads.filter(ad => {
      const matchesText =
        !q ||
        ad.title?.toLowerCase().includes(q) ||
        ad.description?.toLowerCase().includes(q) ||
        ad.category?.toLowerCase().includes(q);

      const matchesCategory =
        !cat || ad.category?.toLowerCase() === cat;

      return matchesText && matchesCategory;
    });
  }


  categoryClass(cat: string) {
    switch (cat?.toLowerCase()) {
      case 'rent': return 'rent';
      case 'buy & sell': return 'buy';
      case 'event': return 'event';
      case 'travel': return 'travel';
      default: return 'other';
    }
  }

 
  isMine(ad: Ad) {
    return ad.ownerId === (localStorage.getItem('userId') || 'demoUser');
  }

  remove(ad: Ad) {
    if (!confirm(`Delete "${ad.title}"?`)) return;
    this.svc.delete(ad.id!).subscribe({
      next: () => {
        this.ads = this.ads.filter(a => a.id !== ad.id);
        this.filtered = this.filtered.filter(a => a.id !== ad.id);
      },
      error: (err) => console.error('Error deleting ad:', err)
    });
  }
}
