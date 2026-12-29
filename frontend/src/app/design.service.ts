import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface WallDesignData {
  points: { x: number; y: number }[];
  selectionMode?: 'polygon' | 'brush';
  brushPoints?: { x: number; y: number }[];
  brushSize?: number;
  color: string;
  opacity: number;
  patternId?: string;
  patternName?: string;
  textureImage?: string;
  patternWidth?: number;
  patternHeight?: number;
  patternScale?: number;
}

export interface SaveDesignData {
  name: string;
  originalImage: string;
  paintedImage: string;
  walls: WallDesignData[];
}

@Injectable({
  providedIn: 'root'
})
export class DesignService {

  private apiUrl = 'https://smart-wall-backend.vercel.app/api/designs';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token') || '';

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  saveDesign(data: SaveDesignData): Observable<any> {
    return this.http.post(
      this.apiUrl,
      data,
      { headers: this.getHeaders() }
    );
  }

  getSavedDesigns(): Observable<any> {
    return this.http.get(
      this.apiUrl,
      { headers: this.getHeaders() }
    );
  }

  getDesignById(id: string): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/${id}`,
      { headers: this.getHeaders() }
    );
  }

  deleteDesign(id: string): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}/${id}`,
      { headers: this.getHeaders() }
    );
  }
}

