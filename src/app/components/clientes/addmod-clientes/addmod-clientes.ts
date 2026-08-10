import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Cliente } from '../../../models/Cliente';
import { ClientesService } from '../../../services/clientes.service';
import { NotificacionesService } from '../../../services/notificaciones.service';
import { GlobalesService } from '../../../services/globales.service';
import { FORMS_IMPORTS } from '../../../imports/forms.import';

@Component({
  selector: 'app-addmod-clientes',
  standalone: true,
  imports: [
    ...FORMS_IMPORTS,
  ],
  templateUrl: './addmod-clientes.html',
  styleUrl: './addmod-clientes.scss'
})
export class AddmodClientes {
  @Output() cerrar = new EventEmitter<boolean>(); //True: si hay que actualizar, False: si no hay que actualizar
  @Input() set cliente(value: Cliente | undefined) { //Cliente a editar
    if (value){
      // Un solo patchValue: montoMensual llega como number desde Cliente,
      // pero el control con [imask] exige siempre un string (si le pasás
      // un number, la directiva tira "value should be string"). Antes se
      // hacía un patchValue(value) con el number crudo y después un segundo
      // patchValue pisándolo con el string formateado — pero ese primer
      // valor crudo ya le llegaba al accessor de imask y explotaba.
      this.formulario.patchValue({
        ...value,
        montoMensual: (value.montoMensual ?? 0).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      });
      this.clienteSeleccionado = value;
    }
    else {
      this.formulario.reset(); //Si no hay valores reiniciamos el formulario
      // Bug preexistente: si no se limpiaba, quedaba la referencia del
      // último cliente editado y una alta posterior (o edición de otro
      // cliente en el mismo diálogo reusado) se mandaba como Modificar
      // con el id viejo -> "ya existe un cliente con el mismo DNI".
      this.clienteSeleccionado = undefined;
    }
  }

  clienteSeleccionado:Cliente | undefined;
  formulario:FormGroup;

  // Campo de clase (no en ngAfterViewInit/setTimeout): tiene que estar
  // disponible ANTES de que corra el @Input set cliente, que hace
  // patchValue de montoMensual de forma síncrona apenas se abre el modal.
  // Si esto llega después (async), la directiva imask se inicializa sin
  // configuración y el valor precargado queda en blanco o en 0 — era la
  // causa de que el "Monto Mensual" no se viera al editar.
  decimal_mask: any = {
    mask: Number,
    scale: 2,
    thousandsSeparator: '.',
    radix: ',',
    normalizeZeros: true,
    padFractionalZeros: true,
    lazy: false,
    signed: false
  };

  constructor(
    private Notificaciones: NotificacionesService,
    private clientesService: ClientesService,
    private Globales: GlobalesService
  ) {
    this.formulario = new FormGroup({
      DNI: new FormControl('', [Validators.required]),
      nombre: new FormControl('', [Validators.required]),
      email: new FormControl('', [Validators.email]),
      descripcion: new FormControl(''),
      montoMensual: new FormControl(''),
    });
  }

  campoInvalido(campo: string): boolean {
    const control = this.formulario.get(campo);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  Guardar(){
    if(this.formulario.invalid){
      this.formulario.markAllAsTouched();
      this.Notificaciones.Warn("Completá los campos requeridos");
      return;
    }

    let nuevoCliente = new Cliente();
    nuevoCliente.DNI = this.formulario.value.DNI;
    nuevoCliente.nombre = this.formulario.value.nombre;
    nuevoCliente.email = this.formulario.value.email;
    nuevoCliente.descripcion = this.formulario.value.descripcion;
    nuevoCliente.montoMensual = this.Globales.EstandarizarDecimal(this.formulario.value.montoMensual || '0');

    if(!this.clienteSeleccionado){
      this.Agregar(nuevoCliente);      
    }else{
      nuevoCliente.id = this.clienteSeleccionado?.id!;
      console.log(nuevoCliente);
      this.Modificar(nuevoCliente);
    }
  }

  Agregar(cliente:Cliente){
    this.clientesService.Agregar(cliente)
      .subscribe(response => {
        if(response=='OK'){
          this.Notificaciones.Success("Cliente creado correctamente");
          this.CerrarModal(true);
        }else{
          this.Notificaciones.Warn(response);
        }
      });
  }

  Modificar(cliente:Cliente){
    this.clientesService.Modificar(cliente)
      .subscribe(response => {
        if(response=='OK'){
          this.Notificaciones.Success("Cliente modificado correctamente");
          this.CerrarModal(true);
        }else{
          this.Notificaciones.Warn(response);
        }
      });
  }

  CerrarModal(actualizar:boolean) {
    this.cerrar.emit(actualizar);
  }
}
