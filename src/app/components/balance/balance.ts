import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChartModule } from 'primeng/chart';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { FloatLabel } from 'primeng/floatlabel';
import { DecimalFormatPipe } from '../../pipes/decimal-format';
import { BalanceService, ResumenBalanceMes } from '../../services/balance.service';

const NOMBRES_MES = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];

@Component({
  selector: 'app-balance',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ChartModule,
    ButtonModule,
    DatePickerModule,
    FloatLabel,
    DecimalFormatPipe
  ],
  templateUrl: './balance.html',
  styleUrl: './balance.scss'
})
export class Balance implements OnInit {
  loading: boolean = false;
  resumen: ResumenBalanceMes[] = [];

  // Rango por defecto: últimos 6 meses (el backend aplica el mismo default
  // si no se manda nada, esto es solo para que los datepickers arranquen
  // mostrando algo coherente).
  desde: Date = new Date(new Date().getFullYear(), new Date().getMonth() - 5, 1);
  hasta: Date = new Date();

  totalCobrado: number = 0;
  totalPendiente: number = 0;

  chartData: any;
  chartOptions: any;

  constructor(private balanceService: BalanceService) {}

  ngOnInit(){
    this.Buscar();
  }

  Buscar(){
    this.loading = true;

    this.balanceService.ObtenerResumen(this.formatearYYYYMM(this.desde), this.formatearYYYYMM(this.hasta))
    .subscribe(response => {
      this.resumen = response ?? [];
      this.totalCobrado = this.resumen.reduce((acc, r) => acc + r.cobrado, 0);
      this.totalPendiente = this.resumen.reduce((acc, r) => acc + r.pendiente, 0);
      this.ArmarGrafico();
      this.loading = false;
    });
  }

  private ArmarGrafico(){
    // Colores del tema de PrimeNG activo (no de la marca), para que el
    // gráfico siga el preset que el usuario tenga elegido y no quede
    // discordante si cambia de color. "Pendiente" usa el naranja base de
    // PrimeUIX (el mismo que ya usa severity="warn" en el resto de la app,
    // ej. estado "Por vencer"), que no cambia con el preset elegido y por
    // eso siempre contrasta bien contra el primario.
    const estilos = getComputedStyle(document.documentElement);
    const colorPrimario = estilos.getPropertyValue('--p-primary-color').trim() || '#18c96b';
    const colorPendiente = estilos.getPropertyValue('--p-orange-500').trim() || '#f97316';

    this.chartData = {
      labels: this.resumen.map(r => this.etiquetaMes(r.mes)),
      datasets: [
        {
          label: 'Cobrado',
          backgroundColor: colorPrimario,
          borderRadius: 4,
          data: this.resumen.map(r => r.cobrado)
        },
        {
          label: 'Pendiente',
          backgroundColor: colorPendiente,
          borderRadius: 4,
          data: this.resumen.map(r => r.pendiente)
        }
      ]
    };

    this.chartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#9e9e9e' } }
      },
      scales: {
        x: { ticks: { color: '#9e9e9e' }, grid: { color: 'rgba(150,150,150,0.15)' } },
        y: { ticks: { color: '#9e9e9e' }, grid: { color: 'rgba(150,150,150,0.15)' }, beginAtZero: true }
      }
    };
  }

  private etiquetaMes(mes: string): string {
    const [anio, m] = mes.split('-').map(Number);
    return `${NOMBRES_MES[m - 1]} ${anio}`;
  }

  private formatearYYYYMM(fecha: Date): string {
    return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`;
  }
}
