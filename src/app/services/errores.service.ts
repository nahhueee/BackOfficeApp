import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable, map } from 'rxjs';
import { ErrorAgregado, ErrorDetalle, ErrorHuella } from '../models/ErrorAgregado';

@Injectable({ providedIn: 'root' })
export class ErroresService {
  constructor(private apiService: ApiService) {}

  ObtenerErroresAgregados(idApp: number): Observable<ErrorAgregado[]> {
    return (this.apiService.get(`errores/agregado/${idApp}`) as Observable<any[]>).pipe(
      map(rows => rows.map(r => new ErrorAgregado(r)))
    );
  }

  /**
   * Problemas distintos dentro de un código (una fila por huella).
   * Responde "qué está fallando", sin abrir por instalación.
   */
  ObtenerHuellasPorCodigo(idApp: number, codigo: string): Observable<ErrorHuella[]> {
    return (this.apiService.get(`errores/huellas/${idApp}/${codigo}`) as Observable<any[]>).pipe(
      map(rows => rows.map(r => new ErrorHuella(r)))
    );
  }

  /**
   * Instalaciones que reportaron un código. Una fila por (instalación, huella):
   * un comercio con dos problemas distintos del mismo código aparece dos veces.
   */
  ObtenerDetalleError(idApp: number, codigo: string): Observable<ErrorDetalle[]> {
    return (this.apiService.get(`errores/codigo/${idApp}/${codigo}`) as Observable<any[]>).pipe(
      map(rows => rows.map(r => new ErrorDetalle(r)))
    );
  }
}
