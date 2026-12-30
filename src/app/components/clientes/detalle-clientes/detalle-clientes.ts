import { Component, ElementRef, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NotificacionesService } from '../../../services/notificaciones.service';
import { ClientesService } from '../../../services/clientes.service';
import { Cliente } from '../../../models/Cliente';
import { Tooltip } from 'primeng/tooltip';
import { ConfirmationService } from 'primeng/api';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { DividerModule } from 'primeng/divider';
import { TableLazyLoadEvent, TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { InputNumberModule } from 'primeng/inputnumber';
import { AppCliente } from '../../../models/AppsCliente';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { PagoCliente } from '../../../models/PagoCliente';
import { Mensualidad } from '../../../models/Mensualidad';
import { FiltroPagosCli } from '../../../models/filtros/FiltroPagosCli';
import { FiltroMensualidades } from '../../../models/filtros/FiltroMensualidades';
import { PagosClienteService } from '../../../services/pagos-cliente.service';
import { MensualidadesService } from '../../../services/mensualidades.service';
import { RecibosService } from '../../../services/recibos.service';
import { Dialog } from 'primeng/dialog';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { FORMS_IMPORTS } from '../../../imports/forms.import';
import { GlobalesService } from '../../../services/globales.service';
import { AddmodClientes } from '../addmod-clientes/addmod-clientes';

// Lista corta y fija de métodos de pago (ver handoff §8.3). Si en algún
// momento hace falta administrarla, se mueve a config; no hace falta ahora.
const OPCIONES_METODO_PAGO = [
  { label: 'Efectivo', value: 'Efectivo' },
  { label: 'Transferencia', value: 'Transferencia' },
  { label: 'Mercado Pago', value: 'Mercado Pago' },
  { label: 'Tarjeta', value: 'Tarjeta' },
  { label: 'Otro', value: 'Otro' },
];

@Component({
  selector: 'app-detalle-clientes',
  standalone: true,
  imports: [
    ...FORMS_IMPORTS,
    Tooltip,
    ConfirmPopupModule,
    DividerModule,
    TableModule,
    TagModule,
    ToggleSwitchModule,
    InputNumberModule,
    SelectModule,
    DatePickerModule,
    Dialog,
    AddmodClientes
  ],
  providers: [ConfirmationService],
  templateUrl: './detalle-clientes.html',
  styleUrl: './detalle-clientes.scss'
})
export class DetalleClientes {
  @ViewChild('montoInput') montoInput!: ElementRef<HTMLInputElement>;

  DNICliente:string = "";
  cliente:Cliente = new Cliente();
  pagos:PagoCliente[] = [];
  totalRecords: number = 0;
  loading: boolean = false;
  filtroActual!: FiltroPagosCli;

  mensualidades:Mensualidad[] = [];
  totalRecordsMensualidades: number = 0;
  loadingMensualidades: boolean = false;
  filtroMensualidadesActual!: FiltroMensualidades;
  mensualidadSeleccionada?: Mensualidad;
  mostrarModalPagarMensualidad: boolean = false;
  formPagarMensualidad: FormGroup;

  opcionesMetodoPago = OPCIONES_METODO_PAGO;

  mostrarmodalAddMod: boolean = false;
  clienteParaEditar?: Cliente;
  mostrarModalPago: boolean = false;
  formPago:FormGroup;
  decimal_mask: any;

  constructor(
    private rutaActiva: ActivatedRoute,
    private Notificaciones: NotificacionesService,
    private Globales:GlobalesService,
    private clientesService: ClientesService,
    private pagosClienteService: PagosClienteService,
    private mensualidadesService: MensualidadesService,
    private recibosService: RecibosService,
    private confirmationService: ConfirmationService,
  ){
    this.formPago = new FormGroup({
      monto: new FormControl('', [Validators.required]),
      fecha: new FormControl(new Date()),
      metodoPago: new FormControl(''),
      obs: new FormControl(''),
    });

    this.formPagarMensualidad = new FormGroup({
      fecha: new FormControl(new Date(), [Validators.required]),
      metodoPago: new FormControl('', [Validators.required]),
      obs: new FormControl(''),
    });
  }

  campoInvalido(campo: string): boolean {
    const control = this.formPago.get(campo);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  campoInvalidoMensualidad(campo: string): boolean {
    const control = this.formPagarMensualidad.get(campo);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  GetEstadoCuentaLabel(estado?: string): string {
    switch (estado) {
      case 'VENCIDA':     return 'Vencida';
      case 'POR_VENCER':  return 'Por vencer';
      case 'PAGADA':      return 'Pagada';
      case 'AL_DIA':      return 'Al día';
      default:            return 'Al día';
    }
  }

  GetEstadoCuentaSeverity(estado?: string): 'success' | 'warn' | 'danger' {
    switch (estado) {
      case 'VENCIDA':     return 'danger';
      case 'POR_VENCER':  return 'warn';
      default:            return 'success'; // AL_DIA y PAGADA
    }
  }

  ngAfterViewInit(){
    setTimeout(() => {
      this.decimal_mask = {
        mask: Number,
        scale: 2,
        thousandsSeparator: '.',
        radix: ',',
        normalizeZeros: true,
        padFractionalZeros: true,
        lazy: false,
        signed: true
      }

      //Obtenemos el id de la caja desde la url
      this.DNICliente = this.rutaActiva.snapshot.params['dni'];
      if(this.DNICliente && this.DNICliente != ""){
        this.ObtenerCliente();
        this.BuscarPagos();
      }
    });
  }

  AbrirEditarCliente(){
    // Misma copia defensiva que en main-clientes.ts: el X del p-dialog no
    // limpia la referencia, así que sin esto reabrir el mismo cliente tras
    // cancelar dejaría el formulario con lo tipeado en el intento anterior.
    this.clienteParaEditar = { ...this.cliente };
    this.mostrarmodalAddMod = true;
  }

  RecargarDatos(valor:boolean){
    if(valor)
      this.ObtenerCliente();
    
    this.mostrarmodalAddMod = false;
  }

  ObtenerCliente(){
    this.clientesService.ObtenerCliente(this.DNICliente)
    .subscribe(response => {
      this.cliente = response;
      this.BuscarMensualidades(); // depende del id numérico, recién disponible acá
    });
  }

  BuscarMensualidades(event?: TableLazyLoadEvent) {
    if(!this.cliente.id) return;

    this.loadingMensualidades = true;

    const pageIndex = (event?.first ?? 0) / (event?.rows ?? 5);
    const pageSize = event?.rows ?? 5;

    this.filtroMensualidadesActual = new FiltroMensualidades({
      pagina: pageIndex + 1,
      tamanioPagina: pageSize,
      idCliente: this.cliente.id
    });

    this.mensualidadesService.ObtenerMensualidades(this.filtroMensualidadesActual).subscribe(response => {
      this.mensualidades = response.registros;
      this.totalRecordsMensualidades = response.total;
      this.loadingMensualidades = false;
    });
  }

  BuscarPagos(event?: TableLazyLoadEvent) {
    if(this.DNICliente == "") return;

    this.loading = true;

    const pageIndex = (event?.first ?? 0) / (event?.rows ?? 10); // página actual
    const pageSize = event?.rows ?? 10;

    this.filtroActual = new FiltroPagosCli({
        pagina: pageIndex + 1,   // tu backend usa base 1
        tamanioPagina: pageSize,
        DNICliente: this.DNICliente
    });

    this.pagosClienteService.ObtenerPagos(this.filtroActual).subscribe(response => {
      this.pagos = response.registros;
      this.totalRecords = response.total;
      this.loading = false;
    });
  }

  // Total mensual del comercio: suma de sus sucursales habilitadas (es lo que se factura)
  get totalMensual(): number {
    return (this.cliente.apps ?? [])
      .filter(a => a.habilitado)
      .reduce((total, a) => total + (a.montoMensual ?? 0), 0);
  }

  GuardarNombre(app: AppCliente, valor: string) {
    const nombre = valor.trim();
    if (nombre === (app.nombre ?? '')) return;
    if (!nombre) {
      this.Notificaciones.Error('El nombre de la sucursal no puede quedar vacío');
      this.RestaurarTerminales();
      return;
    }
    this.ActualizarTerminal(app, { nombre }, () => app.nombre = nombre);
  }

  GuardarMonto(app: AppCliente, valor: number | null | undefined) {
    const monto = Number(valor ?? 0);
    if (monto === app.montoMensual) return;
    this.ActualizarTerminal(app, { montoMensual: monto }, () => app.montoMensual = monto);
  }

  CambiarHabilitacion(app: AppCliente, habilitado: boolean) {
    this.ActualizarTerminal(app, { habilitado }, () => {
      app.habilitado = habilitado;
      if (habilitado) app.pendiente = false;
    });
  }

  // Vuelve a mostrar lo guardado. Se vacía la lista para que los campos se creen de nuevo:
  // si el valor enlazado no cambió, Angular deja en pantalla lo que se había tipeado.
  private RestaurarTerminales() {
    this.cliente.apps = [];
    this.ObtenerCliente();
  }

  private ActualizarTerminal(app: AppCliente, cambios: { nombre?:string, habilitado?:boolean, montoMensual?:number }, alGuardar: () => void) {
    this.clientesService.ActualizarTerminal({ terminal: app.terminal!, idApp: app.app!.id!, ...cambios })
    .subscribe({
      next: response => {
        if(response == "OK"){
          alGuardar();
          this.Notificaciones.Success("Terminal actualizada correctamente");
        }else{
          this.Notificaciones.Error("Ocurrió un error al actualizar la terminal");
          this.RestaurarTerminales();
        }
      },
      error: err => {
        this.Notificaciones.Error(err?.error?.message ?? "Ocurrió un error al actualizar la terminal");
        this.RestaurarTerminales();
      }
    });
  }

  ConfirmarCambioEstado(event: Event, idApp:number, habilitado:boolean) {
    this.confirmationService.confirm({
      target: event.target as EventTarget, 
      message: '¿Actualizar el estado de la terminal?',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí',
      rejectLabel: 'No',
      rejectButtonProps: {
          severity: 'secondary',
          outlined: true
      },
      accept: () => {
        this.clientesService.ActualizarEstadoTerminal(this.cliente.DNI!, idApp, !habilitado)
        .subscribe(response => {
          if(response == "OK"){

            this.Notificaciones.Success("Estado de la terminal actualizado correctamente");
            let app = this.cliente.apps.find(a => a.app?.id == idApp);
            if(app) app.habilitado = !app?.habilitado;

          }else{
            this.Notificaciones.Error("Ocurrió un error al actualizar el estado de la terminal");
          }
        });
      }
    });
  }

  ConfirmarEliminar(event: Event, idTerminal:number) {
    this.confirmationService.confirm({
      target: event.target as EventTarget, 
      message: '¿Eliminar esta terminal?',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí',
      rejectLabel: 'No',
      rejectButtonProps: {
          severity: 'secondary',
          outlined: true
      },
      accept: () => {
        this.clientesService.EliminarTerminal(idTerminal)
        .subscribe(response => {
          if(response == "OK"){

            this.Notificaciones.Success("Terminal eliminada correctamente");
            this.cliente.apps = this.cliente.apps.filter(a => a.id != idTerminal);
          }else{
            this.Notificaciones.Error("Ocurrió un error al intentar eliminar la terminal");
          }
        });
      }
    });
  }

  AgregarPago(){
    this.formPago.reset({ monto: '', fecha: new Date(), metodoPago: '', obs: '' });
    this.mostrarModalPago = true;
  }

  EliminarPago(event: Event, idPago:number){
    this.confirmationService.confirm({
      target: event.target as EventTarget, 
      message: '¿Borrar el registro?',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí',
      rejectLabel: 'No',
      rejectButtonProps: {
          severity: 'secondary',
          outlined: true
      },
      accept: () => {
        this.pagosClienteService.Eliminar(idPago)
        .subscribe(response => {
          if(response == "OK"){

            this.Notificaciones.Success("Pago borrado correctamente");

            //Quitamos del array
            const indice = this.pagos.findIndex(p => p.id == idPago);
            if(indice != -1) this.pagos.splice(indice, 1);

          }else{
            this.Notificaciones.Error("Ocurrió un error al actualizar borrar el pago");
          }
        });
      }
    });
  }

  GuardarPago(){
    if(this.formPago.invalid){
      this.formPago.markAllAsTouched();
      this.Notificaciones.Warn("Completá los campos requeridos");
      return;
    }

    // El backend espera metodo_pago en snake_case para este endpoint (ver
    // handoff §6.2) mientras que la lectura (Obtener) devuelve metodoPago
    // en camelCase. Por eso acá se arma un objeto plano en vez de mandar
    // la instancia de PagoCliente directo.
    const nuevoPago = {
      idCliente: this.cliente.id,
      monto: this.Globales.EstandarizarDecimal(this.formPago.value.monto),
      fecha: this.formPago.value.fecha,
      metodo_pago: this.formPago.value.metodoPago,
      obs: this.formPago.value.obs
    };

    this.pagosClienteService.Agregar(nuevoPago)
    .subscribe(response => {
      if(response == "OK"){
        this.Notificaciones.Success("Pago agregado correctamente");
        this.mostrarModalPago = false;
        this.BuscarPagos();
      }else{
        this.Notificaciones.Warn(response);
      }
    });
  }

  AbrirPagarMensualidad(mensualidad:Mensualidad){
    this.mensualidadSeleccionada = mensualidad;
    this.formPagarMensualidad.reset({ fecha: new Date(), metodoPago: '', obs: '' });
    this.mostrarModalPagarMensualidad = true;
  }

  GuardarPagoMensualidad(){
    if(this.formPagarMensualidad.invalid){
      this.formPagarMensualidad.markAllAsTouched();
      this.Notificaciones.Warn("Completá los campos requeridos");
      return;
    }

    const data = {
      fecha_pago: this.formPagarMensualidad.value.fecha,
      metodo_pago: this.formPagarMensualidad.value.metodoPago,
      obs: this.formPagarMensualidad.value.obs
    };

    this.mensualidadesService.Pagar(this.mensualidadSeleccionada!.id!, data)
    .subscribe(response => {
      if(response == "OK"){
        this.Notificaciones.Success("Mensualidad pagada correctamente");
        this.mostrarModalPagarMensualidad = false;
        this.BuscarMensualidades();
      }else{
        this.Notificaciones.Warn(response);
      }
    });
  }

  VerRecibo(tipo:'mensualidad'|'pago', refId?:number){
    if(!refId) return;

    this.recibosService.Emitir(tipo, refId).subscribe(recibo => {
      if(!recibo?.id){
        this.Notificaciones.Error("No se pudo emitir el recibo");
        return;
      }

      this.recibosService.Descargar(recibo.id).subscribe(blob => {
        const url = window.URL.createObjectURL(blob);
        window.open(url, '_blank');
      });
    });
  }
}
