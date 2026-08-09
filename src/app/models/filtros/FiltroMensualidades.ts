export class FiltroMensualidades{
  pagina: number = 1;
  tamanioPagina: number = 15;
  total: number = 0;
  idCliente?:number;
  estado?:string;
  periodo?:string;

  constructor(data?: any) {
    if (data) {
      this.pagina = data.pagina;
      this.tamanioPagina = data.tamanioPagina;
      this.total = data.total;
      this.idCliente = data.idCliente;
      this.estado = data.estado;
      this.periodo = data.periodo;
    }
  }
}
