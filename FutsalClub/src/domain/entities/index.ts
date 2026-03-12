export interface Socio {
  id: string;
  nombre: string;
  telefono: string;
  email?: string;
  fechaAlta: string;
  estado: 'activo' | 'inactivo';
}

export interface PagoMensualidad {
  id: string;
  socioId: string;
  monto: number;
  mes: number;
  anio: number;
  fechaPago: string;
}

export interface Torneo {
  id: string;
  nombre: string;
  costo: number;
  fechaTorneo: string;
  estaPagado: boolean;
  integranteIds: string[];
}

export interface Tarea {
  id: string;
  torneoId: string;
  titulo: string;
  descripcion?: string;
  fechaVencimiento?: string;
  completada: boolean;
}

export interface Club {
  id: string;
  nombre: string;
  icono?: string;
}
