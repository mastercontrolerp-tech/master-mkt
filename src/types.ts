export interface Department {
  id: string;
  nombre: string; // e.g., 'Ventas', 'Sistemas', 'Recursos Humanos', 'Operaciones'
  area: string; // e.g., 'Comercial', 'Tecnología', 'Administración'
  description?: string;
}

export type UserRole = 'SUPERADMIN' | 'ADMIN' | 'SUPERVISOR' | 'VENDEDOR' | 'GERENTE' | 'COMPRADOR';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  companyId?: string;
  tipoVenta?: 'PRODUCTOS' | 'SERVICIOS' | 'AMBOS';
  departamentoId?: string;
  estado: 'ACTIVO' | 'INACTIVO' | 'SUSPENDIDO';
}

export type ItemType = 'PRODUCTO' | 'SERVICIO';

export interface Item {
  id: string;
  tipo: ItemType;
  nombre: string;
  descripcion: string;
  costo: number; // costo_compra for products, costo_base for services
  margen: number;
  precio_venta: number;
  stock?: number; // Only for products
  stock_minimo?: number; // Only for products
  duracion?: string; // Only for services
  tipo_servicio?: string; // Only for services
  productos_requeridos?: { itemId: string; cantidad: number }[]; // Only for services
  linkedItems?: { itemId: string; cantidad: number }[]; // For linking products to services and vice versa
  categoria: string;
  proveedorId?: string; // Only for products
  dias_surtido?: number; // Only for products
  tipo_pago?: 'CREDITO' | 'CONTADO'; // Only for products
  fecha_caducidad?: string; // Only for products
  createdAt: string;
}

export type LeadEstado = 'NUEVO' | 'CONTACTADO' | 'COTIZADO' | 'CONVERTIDO' | 'PERDIDO';

export type LeadResult = 
  | 'VOLVER_A_LLAMAR' 
  | 'MANDAR_INFORMACION' 
  | 'NO_LE_INTERESA' 
  | 'NO_CONTESTA' 
  | 'BUZON' 
  | 'UNAVIABLE' 
  | 'VISITA' 
  | 'LLAMADA' 
  | 'VIDEOLLAMADA';

export type TaskStatus = 
  | 'POR_EJECUTAR' 
  | 'COMPLETADA' 
  | 'COMPLETADA_TARDE' 
  | 'COMPLETADA_MALA_CALIDAD' 
  | 'COMPLETADA_TARDE_MALA_CALIDAD' 
  | 'SIN_EJECUTAR';

export interface Task {
  id: string;
  leadId?: string;
  clienteId?: string;
  vendedorId: string;
  tipoAccion: LeadResult;
  fechaProgramada: string; // ISO date string
  estado: TaskStatus;
  notas: string;
  createdAt: string;
}

export interface Lead {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  estado: LeadEstado;
  campaña: string;
  vendedorId?: string;
  createdAt: string;
  intentosContacto: number;
  ultimoEvento?: string;    // Nombre del ultimo resultado de gestion
  ultimoEventoFecha?: string;
  proximaTareaFecha?: string; // Fecha de la proxima tarea pendiente
}

export interface Campaign {
  id: string;
  nombre: string;
  plataformas: string[];
  inversion: number;
  leads: number;
  estado: 'ACTIVA' | 'PAUSADA' | 'FINALIZADA';
  tipo: string;
  createdAt: string;
  contenidoAI?: string;
}

export interface Subscription {
  plan: 'FREE' | 'BASIC' | 'PRO' | 'ENTERPRISE';
  status: 'TRIAL' | 'ACTIVE' | 'EXPIRED';
  trialEndsAt: string;
  price: number;
}

export interface CompanyConfig {
  nombre: string;
  telefono: string;
  correo: string;
  horario: string;
  giro: string;
  tamaño: 'PEQUEÑA' | 'MEDIANA' | 'GRANDE';
  ubicacion: string;
  subscription?: Subscription;
}

export interface SaleItem {
  itemId: string;
  nombre: string;
  tipo: ItemType;
  cantidad: number;
  precioUnitario: number;
  costoUnitario: number;
  subtotal: number;
  utilidad: number;
}

export interface Sale {
  id: string;
  clienteId: string;
  clienteNombre: string;
  items: SaleItem[];
  total: number;
  totalUtilidad: number;
  vendedorId: string;
  tipoPago?: string;
  descuento?: number;
  tipoDocumento?: 'VENTA' | 'COTIZACION';
  estado?: 'COMPLETADA' | 'PENDIENTE' | 'CANCELADA';
  createdAt: string;
}

export interface Purchase {
  id: string;
  proveedorId: string;
  proveedor?: string;
  items: {
    itemId: string;
    nombre: string;
    cantidad: number;
    cantidadRecibida?: number;
    costoUnitario: number;
    subtotal: number;
  }[];
  total: number;
  estado: 'PENDIENTE' | 'PARCIAL' | 'RECIBIDO';
  fechaEntrega?: string;
  fecha?: string;
  createdAt: string;
}

export interface SystemLog {
  id: string;
  usuarioId: string;
  usuarioNombre: string;
  accion: string;
  entidad: string;
  valorAnterior?: string;
  valorNuevo?: string;
  timestamp: string;
}
