// Puesto = una PC de una terminal. Lo devuelve GET appscliente/puestos/:terminal/:idApp.
export class Puesto {
    puestoId?:     string;
    nombre?:       string | null;
    hostname?:     string | null;
    so?:           string | null;
    versionFront?: string | null;
    esServidor?:   boolean;
    ultimoVisto?:  Date | null;
    activo?:       boolean;

    constructor(data?: any) {
        if (data) {
            this.puestoId     = data.puestoId;
            this.nombre       = data.nombre;
            this.hostname     = data.hostname;
            this.so           = data.so;
            this.versionFront = data.versionFront;
            this.esServidor   = !!data.esServidor;
            this.ultimoVisto  = data.ultimoVisto ? new Date(data.ultimoVisto) : null;
            this.activo       = !!data.activo;
        }
    }
}
