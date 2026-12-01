// Estructura de cada funcion (con los mismos nombres que la tabla de Supabase)

export interface Funcion {
    id: string;
    pelicula_id: string;
    sala: string;
    fecha_hora: string;
    precio: number;
    idioma: string;
    formato: string;
    // viene cuando se hace el join con peliculas
    peliculas?: {
        id?: string;
        titulo: string;
        clasificacion_edad?: number;
        duracion_minutos?: number;
        portada_url?: string;
        fecha_estreno?: string;
        es_preventa?: boolean;
        precio_preventa?: number;
    };
}
