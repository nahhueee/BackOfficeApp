import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';

export interface ResumenBalanceMes {
  mes: string;      // 'YYYY-MM'
  cobrado: number;
  pendiente: number;
  total: number;
}

@Injectable({
  providedIn: 'root'
})
export class BalanceService {
  constructor(private apiService:ApiService) {}

  ObtenerResumen(desde?: string, hasta?: string): Observable<ResumenBalanceMes[] | null> {
    const params: string[] = [];
    if (desde) params.push(`desde=${desde}`);
    if (hasta) params.push(`hasta=${hasta}`);

    const endpoint = 'balance/resumen' + (params.length ? '?' + params.join('&') : '');
    return this.apiService.get<ResumenBalanceMes[]>(endpoint);
  }
}
