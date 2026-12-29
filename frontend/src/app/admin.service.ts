
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AdminService {

  private apiUrl = 'https://smart-wall-backend.vercel.app/api/admin';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') || '';

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  // User activity and dashboard statistics
  getUserActivity(): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/user-activity`,
      { headers: this.getHeaders() }
    );
  }

  // View all users' saved designs
  getAllSavedDesigns(): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/saved-designs`,
      { headers: this.getHeaders() }
    );
  }

  // Delete a saved design as Admin
  deleteSavedDesign(id: string): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}/saved-designs/${id}`,
      { headers: this.getHeaders() }
    );
  }

  // Get system configuration
  getSettings(): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/settings`,
      { headers: this.getHeaders() }
    );
  }

  // Update system configuration
  updateSettings(data: any): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/settings`,
      data,
      { headers: this.getHeaders() }
    );
  }

  // Pattern management
  getPatterns(): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/patterns`,
      { headers: this.getHeaders() }
    );
  }

  addPattern(data: any): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/patterns`,
      data,
      { headers: this.getHeaders() }
    );
  }

  updatePattern(id: string, data: any): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/patterns/${id}`,
      data,
      { headers: this.getHeaders() }
    );
  }

  deletePattern(id: string): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}/patterns/${id}`,
      { headers: this.getHeaders() }
    );
  }
}

