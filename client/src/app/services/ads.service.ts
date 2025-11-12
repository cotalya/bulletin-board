import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Ad } from '../models/ad';

@Injectable({ providedIn: 'root' })
export class AdsService {
  private api = 'http://localhost:5050/api/ads'; 

  constructor(private http: HttpClient) {}

  //get all ads
  getAll(): Observable<Ad[]> {
    return this.http.get<Ad[]>(this.api);
  }

  //get specific ad by id
  get(id: string): Observable<Ad> {
    return this.http.get<Ad>(`${this.api}/${id}`);
  }

  //create new ad
  create(ad: Ad, file?: File): Observable<Ad> {
    const formData = new FormData();
    formData.append('title', ad.title);
    formData.append('description', ad.description);
    formData.append('category', ad.category);
    formData.append('price', ad.price?.toString() || '');
    formData.append('ownerId', ad.ownerId || '');


    if (ad.latitude !== undefined) formData.append('latitude', ad.latitude.toString());
    if (ad.longitude !== undefined) formData.append('longitude', ad.longitude.toString());

    
    if (file) formData.append('image', file);

    return this.http.post<Ad>(this.api, formData);
  }

//update existing ad
  update(id: string, ad: Ad): Observable<Ad> {
    return this.http.put<Ad>(`${this.api}/${id}`, ad);
  }

  //delete ad
  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
}
