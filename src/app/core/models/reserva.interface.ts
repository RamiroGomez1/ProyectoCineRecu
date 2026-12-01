// Estructura de cada reserva (con los mismos nombres que la tabla de Supabase)

import { Funcion } from './funcion.interface';

export interface ItemCandy {
    nombre: string;
    cantidad: number;
}

export interface Reserva {
    id: string;
    funcion_id: string;
    usuario_id: string | null;
    asientos: string[];
    total_pagar: number;
    qr_codigo: string;
    estado: 'bloqueada' | 'confirmada' | 'cancelada' | 'usada';
    fecha_compra: string;
    items_candy?: ItemCandy[];
    candy_entregado?: boolean;
    metodo_pago?: string;
    // viene cuando se hace el join con funciones
    funciones?: Funcion;
}
