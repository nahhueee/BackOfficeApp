import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';
import { Recibo } from '../models/Recibo';

@Injectable({
  providedIn: 'root'
})
export class RecibosService {
  constructor(private apiService:ApiService) {}

  Emitir(tipo:'mensualidad'|'pago', refId:number): Observable<Recibo | null>{
    return this.apiService.post<Recibo>('recibos/emitir', { tipo, ref_id: refId });
  }

  Descargar(id:number): Observable<Blob>{
    return this.apiService.getBlob(`recibos/descargar/${id}`);
  }
}
