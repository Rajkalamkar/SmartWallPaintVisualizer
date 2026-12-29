
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface Colour {
  _id: string;
  name: string;
  hexCode: string;
  shade: string;
  description: string;
  isActive: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ColourService {

  private apiUrl = 'https://smart-wall-backend.vercel.app/api/colours';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.authService.getToken()}`
    });
  }

  getColours(): Observable<any> {
    return this.http.get(this.apiUrl);
  }

  addColour(data: {
    name: string;
    hexCode: string;
    shade: string;
    description: string;
  }): Observable<any> {
    return this.http.post(this.apiUrl, data, {
      headers: this.getHeaders()
    });
  }

  updateColour(id: string, data: Partial<Colour>): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, data, {
      headers: this.getHeaders()
    });
  }

  deleteColour(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders()
    });
  }
}
