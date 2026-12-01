import { AbstractControl } from '@angular/forms';

// el usuario escribe dd/mm/yyyy pero en la base se guarda yyyy-mm-dd
export function aFechaBase(texto: string | null | undefined): string {
  const partes = (texto || '').split('/');
  if (partes.length !== 3) return '';
  const [dia, mes, anio] = partes;
  return `${anio}-${mes}-${dia}`;
}

// al reves, para cargar en el input una fecha que viene de la base
export function aFechaInput(fecha: string | null | undefined): string {
  if (!fecha) return '';
  const [anio, mes, dia] = fecha.slice(0, 10).split('-');
  return `${dia}/${mes}/${anio}`;
}

// que tenga el formato dd/mm/yyyy y que la fecha exista (31/02 no vale)
export function fechaValida(control: AbstractControl) {
  if (!control.value) return null;
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(control.value)) return { fechaInvalida: true };
  const fecha = new Date(aFechaBase(control.value) + 'T00:00:00');
  if (isNaN(fecha.getTime()) || aFechaInput(fecha.toLocaleDateString('en-CA')) !== control.value) {
    return { fechaInvalida: true };
  }
  return null;
}
