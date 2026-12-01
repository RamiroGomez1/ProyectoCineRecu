// Estructura de cada butaca de la sala

export interface Asiento {
    id: string;
    fila: string;
    numero: number;
    tipo: 'normal' | 'discapacidad' | 'vip';
    estado: 'libre' | 'ocupada' | 'seleccionada';
    precio: number;
}
