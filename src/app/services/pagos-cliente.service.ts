import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { FiltroPagosCli } from '../models/filtros/FiltroPagosCli';
import { Observable } from 'rxjs';
import { PagoCliente } from '../models/PagoCliente';

@Injectable({
  providedIn: 'root'
})
export class PagosClienteService {
  constructor(private apiService:ApiService) {}
    
  //#region OBTENER
  ObtenerPagos(filtro:FiltroPagosCli): Observable<any> {
    return this.apiService.post('pagoscliente/obtener', filtro)
  }
  //#endregion

  //#region ABM
  // Nota: el body real incluye metodo_pago en snake_case (ver handoff
  // §6.2), distinto del camelCase que usa el modelo PagoCliente al leer.
  // Por eso el tipo es más laxo que PagoCliente acá.
  Agregar(pago:Partial<PagoCliente> & { metodo_pago?:string }): Observable<any>{
    return this.apiService.post('pagoscliente/agregar', pago)
  }
  
  Eliminar(id:number): Observable<any>{
    return this.apiService.delete(`pagoscliente/eliminar/${id}`)
  }
  //#endregion
}
