# PROMPT DE CONSTRUCCIÓN: MASTER MARKETING (SaaS ERP/CRM)

**Rol de la IA:** Eres un Ingeniero de Software Full-Stack Senior. Tu objetivo es construir una aplicación web llamada "Master Marketing", un sistema SaaS (ERP y CRM) para la gestión empresarial. 

## 1. Stack Tecnológico Requerido
*   **Frontend:** React (Vite 18+), TypeScript, Tailwind CSS.
*   **Iconos y Gráficos:** `lucide-react` para iconos, `recharts` para gráficos.
*   **Backend (Mock):** Node.js con Express (`server.ts`) ejecutándose simultáneamente.
*   **Base de datos:** En memoria (arrays en `server.ts`) generados dinámicamente al iniciar, simulando consultas HTTP reales (`fetch`).

## 2. Tipos de Datos Principales (`types.ts`)
Debes implementar estrictamente las siguientes interfaces:

```typescript
export type UserRole = 'SUPERADMIN' | 'ADMIN' | 'GERENTE' | 'SUPERVISOR' | 'VENDEDOR' | 'COMPRADOR';
export type ItemType = 'PRODUCTO' | 'SERVICIO';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  tipoVenta?: 'PRODUCTOS' | 'SERVICIOS' | 'AMBOS'; // Solo aplica para VENDEDOR
}

export interface Item {
  id: string;
  tipo: ItemType;
  nombre: string;
  descripcion: string;
  costo: number; 
  margen: number;
  precio_venta: number;
  stock?: number;
  stock_minimo?: number;
  categoria: string;
  proveedorId?: string;
  dias_surtido?: number;
  tipo_pago?: 'CONTADO' | 'CREDITO';
  tipo_servicio?: string;
  duracion?: string;
  productos_requeridos?: { itemId: string, cantidad: number }[]; // Para servicios
  linkedItems?: { itemId: string, cantidad: number }[]; // Para ventas cruzadas en productos
}

export interface Lead {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  estado: 'NUEVO' | 'CONTACTADO' | 'EN_PROGRESO' | 'CONVERTIDO' | 'DESCARTADO';
  campaña: string;
  vendedorId: string | null;
  createdAt: string;
}
```

## 3. Generación de Base de Datos Base (`server.ts`)
El servidor backend debe inicializarse con datos precargados:
*   **Usuarios fijos obligatorios:**
    1. superadmin (`mastercontrolerp@gmail.com`)
    2. admin (`admin@mastermarketing.com`)
    3. gerente (`gerente@mastermarketing.com`)
    4. supervisor (`supervisor@mastermarketing.com`)
    5. comprador (`compras@mastermarketing.com`)
    6. vendedor (`vendedor@mastermarketing.com`, `tipoVenta`: 'AMBOS')
    *(Todos con contraseña: `password123`)*
*   Generar mediante bucles: +200 Proveedores, +1000 Productos (repartidos con categorías aleatorias, estatus de stock, caducidad), +30 Servicios, +500 Clientes, y +200 Leads.

## 4. Control de Acceso y Restricciones por Rol (CRÍTICO)
El Sidebar (`Sidebar.tsx`) y el Backend (`server.ts`) deben aplicar lógica condicional hermética:

*   **VENDEDOR:** 
    *   **Menú Permitido:** Mi Rendimiento (Dashboard), Leads CRM, Clientes, Ventas. 
    *   **Regla CRM y Clientes:** Las vistas y endpoints de la API (`/api/leads`, `/api/clients`, `/api/dashboard/metrics`) DEBEN requerir que se mande el `vendedorId`. Un vendedor SOLO puede ver y acceder a la data estrictamente asignada a su ID.
    *   **Regla Asignación:** El vendedor NO PUEDE asignarse Leads a sí mismo. El control de asignación (`<select>`) debe ocultarse para este rol, solo muestran quién lo tiene.
    *   **Regla Módulo de Ventas:** Al listar ítems para vender, el array debe filtrarse según el `user.tipoVenta` ('PRODUCTOS' oculta servicios, 'SERVICIOS' oculta productos).
*   **COMPRADOR:**
    *   **Menú Permitido:** Productos, Inventario, Compras, Proveedores.
    *   **Regla:** NO tiene acceso a Ventas, CRM, Marketing ni Dashboards operativos.
*   **SUPERVISOR:**
    *   **Menú Permitido:** Dashboard, Leads, Marketing IA, Productos, Servicios, Ventas, Clientes. (Puede asignar Leads a los vendedores).
    *   **Regla Dashboard:** No ve estadísticas financieras de compras totales ni valor total de stock. Su Dashboard es puramente del rendimiento comercial del equipo.
*   **SUPERADMIN:**
    *   Tiene el menú completo. Además, dispone de una ruta exclusiva `/superadmin` estructurada como un panel multi-tenant que muestra qué empresas operan el software SaaS, su plan (TRIAL, PRO, ENTERPRISE), el límite de usuarios y su MRR (Ingreso recurrente visual).

## 5. Lógica Compleja de Módulos
*   **Módulo de Productos/Servicios:**
    *   Un "Servicio" permite agregar en su formulario a otros "Productos" previamente dados de alta como insumos necesarios (`productos_requeridos`).
    *   Un "Producto" debe permitir agregar "Servicios vinculados" para venta cruzada.
    *   Debe existir un botón simulado de **"✨ Sugerencia de IA"** justo arriba del campo "Descripción" que genere (vía código estático) una descripción atractiva para marketing del producto basándose en su nombre.
*   **Módulo de Leads CRM:**
    *   Cada Lead tiene un botón de acciones. Se requiere integrar un botón "Respuestas con IA ✨" que, dependiendo de la etapa de venta (`estado`), encienda un modal que sugiera un texto de WhatsApp/Email para convencer o recuperar al cliente simulando integración con modelos de lenguaje.

## Instrucciones Inmediatas de Ejecución
Por favor, genera primero la estructura base de componentes (`App.tsx`, `AuthContext.tsx`, `Sidebar.tsx`, `types.ts` y `server.ts`). Asegúrate de que las API falsas intercepten `vendedorId` por query string. No expliques el código sobradamente, implementa la base y confirma que entiendes las reglas de seguridad de datos por rol.
