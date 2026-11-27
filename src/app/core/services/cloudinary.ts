import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface CloudinaryUploadResponse {
secure_url: string;
public_id: string;
format: string;
width: number;
height: number;
}

@Injectable({
providedIn: 'root'
})
export class CloudinaryService {
private http = inject(HttpClient);

uploadImage(file: File): Observable<CloudinaryUploadResponse> {
const formData = new FormData();

formData.append('file', file);
formData.append('upload_preset', environment.cloudinary.uploadPreset);

const url = `https://api.cloudinary.com/v1_1/${environment.cloudinary.cloudName}/image/upload`;

return this.http.post<CloudinaryUploadResponse>(url, formData);
}
}
