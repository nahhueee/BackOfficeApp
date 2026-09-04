export class ErrorAgregado {
  codigo:                 string;
  cantidadTotal:          number;
  instalacionesAfectadas: number;
  primeraOcurrencia:      Date | null;
  ultimaOcurrencia:       Date | null;

  constructor(data?: any) {
    this.codigo                 = data?.codigo                  ?? '';
    this.cantidadTotal          = data?.cantidad_total           ?? 0;
    this.instalacionesAfectadas = data?.instalaciones_afectadas  ?? 0;
    this.primeraOcurrencia      = data?.primera_ocurrencia ? new Date(data.primera_ocurrencia) : null;
    this.ultimaOcurrencia       = data?.ultima_ocurrencia  ? new Date(data.ultima_ocurrencia)  : null;
  }
}

/**
 * Detalle técnico que la terminal manda junto con el error (schema 2 del batch).
 * Todo opcional: los errores de background no tienen ruta HTTP, los del front no
 * tienen módulo, y las filas anteriores a la migración fase 7 no tienen nada.
 */
export class DetalleTecnicoError {
  route:      string | null;
  metodoHttp: string | null;
  modulo:     string | null;
  metodo:     string | null;
  pantalla:   string | null;
  causa:      string | null;
  stack:      string | null;

  constructor(data?: any) {
    this.route      = data?.route       ?? null;
    this.metodoHttp = data?.metodo_http ?? null;
    this.modulo     = data?.modulo      ?? null;
    this.metodo     = data?.metodo      ?? null;
    this.pantalla   = data?.pantalla    ?? null;
    this.causa      = data?.causa       ?? null;
    this.stack      = data?.stack       ?? null;
  }

  /** Dónde ocurrió, en una línea. Es lo que distingue dos problemas del mismo código. */
  get origen(): string {
    if (this.modulo)   return this.metodo ? `${this.modulo} · ${this.metodo}` : this.modulo;
    if (this.pantalla) return this.pantalla;
    if (this.route)    return this.metodoHttp ? `${this.metodoHttp} ${this.route}` : this.route;
    return '';
  }

  get tieneDatos(): boolean {
    return !!(this.route || this.modulo || this.pantalla || this.causa || this.stack);
  }
}

/**
 * Un problema concreto dentro de un código: la terminal agrupa por "huella"
 * (código + mensaje normalizado + origen), así que dos filas con el mismo
 * código y distinta huella son dos fallas distintas, no la misma repetida.
 */
export class ErrorHuella extends DetalleTecnicoError {
  huella:                 string;
  mensaje:                string | null;
  cantidadTotal:          number;
  instalacionesAfectadas: number;
  primeraOcurrencia:      Date | null;
  ultimaOcurrencia:       Date | null;

  constructor(data?: any) {
    super(data);
    this.huella                 = data?.huella                  ?? '';
    this.mensaje                = data?.mensaje                 ?? null;
    this.cantidadTotal          = data?.cantidad_total           ?? 0;
    this.instalacionesAfectadas = data?.instalaciones_afectadas  ?? 0;
    this.primeraOcurrencia      = data?.primera_ocurrencia ? new Date(data.primera_ocurrencia) : null;
    this.ultimaOcurrencia       = data?.ultima_ocurrencia  ? new Date(data.ultima_ocurrencia)  : null;
  }
}

export class ErrorDetalle extends DetalleTecnicoError {
  cliente:           string;
  DNI:               number;
  huella:            string;
  cantidad:          number;
  primeraOcurrencia: Date | null;
  ultimaOcurrencia:  Date | null;
  mensaje:           string | null;

  constructor(data?: any) {
    super(data);
    this.cliente           = data?.cliente            ?? '';
    this.DNI               = data?.DNI                ?? 0;
    this.huella            = data?.huella             ?? '';
    this.cantidad          = data?.cantidad            ?? 0;
    this.primeraOcurrencia = data?.primera_ocurrencia ? new Date(data.primera_ocurrencia) : null;
    this.ultimaOcurrencia  = data?.ultima_ocurrencia  ? new Date(data.ultima_ocurrencia)  : null;
    this.mensaje           = data?.mensaje             ?? null;
  }
}
