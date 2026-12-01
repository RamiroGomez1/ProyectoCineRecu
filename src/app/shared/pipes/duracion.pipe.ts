import { Pipe, PipeTransform } from '@angular/core';

// pasa los minutos de la pelicula a horas y minutos
// uso: {{ peli.duracion_minutos | duracion }}  ->  135 queda "2h 15m"
@Pipe({
  name: 'duracion',
})
export class DuracionPipe implements PipeTransform {
  transform(minutos: number | null | undefined): string {
    if (!minutos || minutos <= 0) return '-';

    const horas = Math.floor(minutos / 60);
    const resto = minutos % 60;

    if (horas === 0) return `${resto}m`;
    if (resto === 0) return `${horas}h`;
    return `${horas}h ${resto}m`;
  }
}
