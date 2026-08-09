export class Recibo {
    id?:number;
    numero?:number;

    constructor(data?: any) {
        if (data) {
          this.id = data.id;
          this.numero = data.numero;
        }
    }
}
