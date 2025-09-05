import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { lisBaseUrl } from '../../util/constants';

@Injectable({
  providedIn: 'root'
})
export class PatientService {

  constructor(private http: HttpClient) {}

  getPatientReport(fromDate: string, toDate: string, uhid: string, token: string): Observable<any> {
  const headers = new HttpHeaders({
    'Authorization': `Bearer ${token}`  // send token in Authorization header
  });
  return this.http.post<any>(
    `${lisBaseUrl}patient/findReport?fromDate=${fromDate}&toDate=${toDate}&uhid=${uhid}`,
    null,
    { headers }
  );
}

}
