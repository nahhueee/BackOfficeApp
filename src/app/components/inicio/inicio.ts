import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ClientesService } from '../../services/clientes.service';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink
  ],
  templateUrl: './inicio.html',
  styleUrl: './inicio.scss'
})
export class Inicio implements OnInit {
  // Sucursales creadas desde un instalador que todavía no se habilitaron
  pendientes: number = 0;

  constructor(private clientesService: ClientesService) {}

  ngOnInit() {
    this.clientesService.ObtenerPendientes().subscribe(response => this.pendientes = response?.total ?? 0);
  }
}
