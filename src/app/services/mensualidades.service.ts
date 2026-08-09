import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { FiltroMensualidades } from '../models/filtros/FiltroMensualidades';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MensualidadesService {
  constructor(private apiService:ApiService) {}

  //#region OBTENER
  ObtenerMensualidades(filtro:FiltroMensualidades): Observable<any> {
    return this.apiService.post('mensualidades/obtener', filtro)
  }
  //#endregion

  //#region ABM
  Pagar(id:number, data:any): Observable<any>{
    return this.apiService.post(`mensualidades/pagar/${id}`, data)
  }
  //#endregion
}
