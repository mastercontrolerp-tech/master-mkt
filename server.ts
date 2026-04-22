import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { fileURLToPath } from 'url';
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize Gemini AI Client
  let ai: GoogleGenAI | null = null;
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }

  app.use(express.json());

  // Mock Database
  let users = [
    { id: 'superadmin-1', name: 'Master Control', email: 'mastercontrolerp@gmail.com', password: 'password123', role: 'SUPERADMIN', estado: 'ACTIVO', departamentoId: 'dep-1' },
    { id: 'admin-1', name: 'Admin User', email: 'admin@mastermarketing.com', password: 'password123', role: 'ADMIN', estado: 'ACTIVO', departamentoId: 'dep-1' },
    { id: 'gerente-1', name: 'Gerente User', email: 'gerente@mastermarketing.com', password: 'password123', role: 'GERENTE', estado: 'ACTIVO', departamentoId: 'dep-4' },
    { id: 'supervisor-1', name: 'Supervisor User', email: 'supervisor@mastermarketing.com', password: 'password123', role: 'SUPERVISOR', estado: 'ACTIVO', departamentoId: 'dep-2' },
    { id: 'comprador-1', name: 'Comprador User', email: 'compras@mastermarketing.com', password: 'password123', role: 'COMPRADOR', estado: 'ACTIVO', departamentoId: 'dep-4' },
    { id: 'vendedor-1', name: 'Vendedor User', email: 'vendedor@mastermarketing.com', password: 'password123', role: 'VENDEDOR', tipoVenta: 'AMBOS', estado: 'ACTIVO', departamentoId: 'dep-2' },
  ];

  let departments = [
    { id: 'dep-1', nombre: 'Dirección General', area: 'Administración', description: 'Alta gerencia y dirección' },
    { id: 'dep-2', nombre: 'Ventas y Comercial', area: 'Comercial', description: 'Ejecutivos de venta y relaciones públicas' },
    { id: 'dep-3', nombre: 'Recursos Humanos', area: 'Administración', description: 'Gestión de talento y personal' },
    { id: 'dep-4', nombre: 'Operaciones', area: 'Operaciones', description: 'Supervisión de operaciones y logística' },
    { id: 'dep-5', nombre: 'Sistemas y TI', area: 'Tecnología', description: 'Soporte técnico e infraestrucura' },
  ];

  let categories = [
    'Hardware', 'Software', 'Servicios', 'Accesorios', 'Consultoría', 'Mantenimiento', 'Comestibles', 'Reparación Vehículos', 'Renta Propiedades'
  ];

  // ... (rest of the mock data)
  let sales: any[] = [];
  let purchases: any[] = [];
  let leads = [
    { id: '1', nombre: 'Juan Perez', email: 'juan@example.com', telefono: '12345678', estado: 'NUEVO', campaña: 'FB Ads', vendedorId: 'vendedor-1', createdAt: new Date().toISOString(), intentosContacto: 0, ultimoEvento: undefined as undefined | string, ultimoEventoFecha: undefined as undefined | string, proximaTareaFecha: undefined as undefined | string }
  ];
  let tasks: any[] = [];
  let campaigns = [
    { id: 'c1', nombre: 'Lanzamiento Primavera', plataformas: ['Facebook', 'Instagram'], inversion: 500, leads: 45, estado: 'ACTIVA', tipo: 'Conversión', createdAt: new Date().toISOString() }
  ];
  let providers: any[] = [];
  let clients: any[] = [];
  let items: any[] = [];
  
  // Data Generation Logic
  const generateData = () => {
    const currentYear = new Date().getFullYear();
    const getRandomDate = () => {
      const start = new Date(currentYear, 0, 1);
      const end = new Date();
      return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime())).toISOString();
    };

    // Generate 200 Providers
    for (let i = 1; i <= 200; i++) {
      providers.push({
        id: `prov-${i}`,
        nombre: `Proveedor Muestra ${i}`,
        contacto: `Contacto ${i}`,
        telefono: `555-${Math.floor(1000 + Math.random() * 9000)}`,
        email: `proveedor${i}@ejemplo.com`,
        categoria: categories[Math.floor(Math.random() * categories.length)],
        tiempo_entrega: Math.floor(Math.random() * 14) + 1, // 1 to 14 days
        cobra_envio: Math.random() > 0.5
      });
    }

    // Generate 1000 Products
    for (let i = 1; i <= 1000; i++) {
      const isComestible = Math.random() > 0.8;
      const costo = Math.floor(Math.random() * 500) + 10;
      const margen = Math.floor(Math.random() * 40) + 10;
      const caducidad = new Date();
      caducidad.setMonth(caducidad.getMonth() + Math.floor(Math.random() * 24) + 1);

      items.push({
        id: `prod-${i}`,
        tipo: 'PRODUCTO',
        nombre: isComestible ? `Producto Comestible ${i}` : `Producto General ${i}`,
        descripcion: `Descripción detallada del producto ${i}`,
        costo: costo,
        margen: margen,
        precio_venta: costo * (1 + margen / 100),
        stock: Math.floor(Math.random() * 100) + 10,
        stock_minimo: 5,
        categoria: isComestible ? 'Comestibles' : categories[Math.floor(Math.random() * categories.length)],
        proveedorId: `prov-${Math.floor(Math.random() * 200) + 1}`,
        dias_surtido: Math.floor(Math.random() * 15) + 1,
        tipo_pago: Math.random() > 0.5 ? 'CREDITO' : 'CONTADO',
        fecha_caducidad: isComestible ? caducidad.toISOString().split('T')[0] : undefined,
        createdAt: getRandomDate()
      });
    }

    // Generate 30 Services
    const serviceTypes = ['Renta de Casas', 'Reparación de Vehículos', 'Consultoría Especializada', 'Mantenimiento General'];
    for (let i = 1; i <= 30; i++) {
      const costo = Math.floor(Math.random() * 1000) + 100;
      const margen = Math.floor(Math.random() * 60) + 20;
      const type = serviceTypes[Math.floor(Math.random() * serviceTypes.length)];
      
      items.push({
        id: `serv-${i}`,
        tipo: 'SERVICIO',
        nombre: `Servicio de ${type} ${i}`,
        descripcion: `Descripción del servicio de ${type}`,
        costo: costo,
        margen: margen,
        precio_venta: costo * (1 + margen / 100),
        categoria: type,
        duracion: `${Math.floor(Math.random() * 8) + 1}h`,
        tipo_servicio: type,
        productos_requeridos: Math.random() > 0.5 ? [{ itemId: `prod-${Math.floor(Math.random() * 1000) + 1}`, cantidad: Math.floor(Math.random() * 5) + 1 }] : [],
        createdAt: getRandomDate()
      });
    }

    // Generate 500 Clients
    for (let i = 1; i <= 500; i++) {
      clients.push({
        id: `cli-${i}`,
        nombre: `Cliente Muestra ${i}`,
        email: `cliente${i}@ejemplo.com`,
        telefono: `555-${Math.floor(1000 + Math.random() * 9000)}`,
        total_compras: 0,
        ultima_compra: null,
        vendedorId: Math.random() > 0.5 ? 'vendedor-1' : undefined // Assign some to vendedor-1
      });
    }

    // Generate 500 Sales
    for (let i = 1; i <= 500; i++) {
      const numItems = Math.floor(Math.random() * 5) + 1;
      const saleItems = [];
      let total = 0;
      let totalUtilidad = 0;

      for (let j = 0; j < numItems; j++) {
        const item = items[Math.floor(Math.random() * items.length)];
        const cantidad = Math.floor(Math.random() * 3) + 1;
        const subtotal = item.precio_venta * cantidad;
        const utilidad = (item.precio_venta - item.costo) * cantidad;
        
        saleItems.push({
          itemId: item.id,
          nombre: item.nombre,
          tipo: item.tipo,
          cantidad: cantidad,
          precioUnitario: item.precio_venta,
          costoUnitario: item.costo,
          subtotal: subtotal,
          utilidad: utilidad
        });
        
        total += subtotal;
        totalUtilidad += utilidad;
      }

      const client = clients[Math.floor(Math.random() * clients.length)];
      const date = getRandomDate();

      sales.push({
        id: `VEN-${1000 + i}`,
        clienteId: client.id,
        clienteNombre: client.nombre,
        items: saleItems,
        total: total,
        totalUtilidad: totalUtilidad,
        vendedorId: 'vendedor-1',
        tipoPago: Math.random() > 0.5 ? 'CONTADO' : 'TARJETA',
        descuento: 0,
        tipoDocumento: 'VENTA',
        estado: 'COMPLETADA',
        createdAt: date
      });

      client.total_compras += total;
      if (!client.ultima_compra || new Date(date) > new Date(client.ultima_compra)) {
        client.ultima_compra = date;
      }
    }

    // Generate 200 Purchases
    for (let i = 1; i <= 200; i++) {
      const numItems = Math.floor(Math.random() * 5) + 1;
      const purchaseItems = [];
      let total = 0;
      const provider = providers[Math.floor(Math.random() * providers.length)];

      for (let j = 0; j < numItems; j++) {
        const product = items.filter(item => item.tipo === 'PRODUCTO')[Math.floor(Math.random() * 1000)];
        const cantidad = Math.floor(Math.random() * 20) + 5;
        const subtotal = product.costo * cantidad;
        
        purchaseItems.push({
          itemId: product.id,
          nombre: product.nombre,
          cantidad: cantidad,
          cantidadRecibida: cantidad, // Assuming all received for historical data
          costoUnitario: product.costo,
          subtotal: subtotal
        });
        
        total += subtotal;
      }

      purchases.push({
        id: `COMP-${1000 + i}`,
        proveedorId: provider.id,
        proveedor: provider.nombre,
        items: purchaseItems,
        total: total,
        estado: 'RECIBIDO',
        fechaEntrega: getRandomDate(),
        fecha: getRandomDate(),
        createdAt: getRandomDate()
      });
    }
  };

  // Run data generation
  generateData();
  let logs: any[] = [];
  let companyConfig = {
    nombre: 'Empresa Muestra',
    telefono: '+52 55 1234 5678',
    correo: 'contacto@empresamuestra.com',
    horario: '9:00 AM - 6:00 PM',
    giro: 'Servicios y Productos Generales',
    tamaño: 'MEDIANA',
    ubicacion: 'Ciudad de México',
    subscription: {
      plan: 'PRO',
      status: 'ACTIVE',
      trialEndsAt: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
      price: 99
    }
  };

  let socialConnections = {
    facebook: { 
      connected: !!process.env.META_ACCESS_TOKEN, 
      accountName: process.env.META_ACCESS_TOKEN ? 'Cuenta Meta (Token Manual)' : null,
      accessToken: process.env.META_ACCESS_TOKEN || null
    },
    instagram: { connected: false, accountName: null },
    tiktok: { connected: false, accountName: null },
    google: { connected: false, accountName: null }
  };

  // Auth Routes
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } else {
      res.status(401).json({ error: "Credenciales inválidas" });
    }
  });

  app.post("/api/auth/register", (req, res) => {
    const { name, email, password, role = 'VENDEDOR', companyName, phone } = req.body;
    if (users.find(u => u.email === email)) {
      return res.status(400).json({ error: "El correo ya está registrado" });
    }

    // Simple validation for new company
    if (companyName && phone) {
      companyConfig.nombre = companyName;
      companyConfig.telefono = phone;
      companyConfig.correo = email;
    }

    const newUser = { id: Math.random().toString(36).substr(2, 9), name, email, password, role, estado: 'ACTIVO', departamentoId: '' };
    users.push(newUser as any);
    const { password: _, ...userWithoutPassword } = newUser;
    res.json(userWithoutPassword);
  });

  // API Routes
  app.get("/api/dashboard/metrics", (req, res) => {
    const { start_date, end_date, vendedorId } = req.query;
    
    let filteredSales = sales.filter(s => {
      if (!start_date || !end_date) return true;
      const date = new Date(s.createdAt);
      return date >= new Date(start_date as string) && date <= new Date(end_date as string);
    });

    if (vendedorId) {
      filteredSales = filteredSales.filter(s => s.vendedorId === vendedorId);
    }

    const filteredPurchases = purchases.filter(p => {
      if (!start_date || !end_date) return true;
      const date = new Date(p.createdAt);
      return date >= new Date(start_date as string) && date <= new Date(end_date as string);
    });

    let filteredLeads = leads.filter(l => {
      if (!start_date || !end_date) return true;
      const date = new Date(l.createdAt);
      return date >= new Date(start_date as string) && date <= new Date(end_date as string);
    });

    if (vendedorId) {
      filteredLeads = filteredLeads.filter(l => l.vendedorId === vendedorId);
    }

    const totalSales = filteredSales.reduce((acc, s) => acc + s.total, 0);
    const totalPurchases = filteredPurchases.reduce((acc, p) => acc + p.total, 0);
    const totalUtility = filteredSales.reduce((acc, s) => acc + s.totalUtilidad, 0);
    const globalMargin = totalSales > 0 ? (totalUtility / totalSales) * 100 : 0;
    const totalStock = items.filter(i => i.tipo === 'PRODUCTO').reduce((acc, i) => acc + (i.stock || 0), 0);
    const servicesSold = filteredSales.reduce((acc, s) => acc + s.items.filter(si => si.tipo === 'SERVICIO').length, 0);
    const leadsGenerated = filteredLeads.length;
    const conversions = filteredLeads.filter(l => l.estado === 'CONVERTIDO').length;
    const totalInvestment = campaigns.reduce((acc, c) => acc + c.inversion, 0);

    // Group sales by day for charts
    const salesByDayMap: Record<string, { date: string, prod: number, serv: number, total: number, utility: number }> = {};
    
    filteredSales.forEach(s => {
      const dateStr = new Date(s.createdAt).toISOString().split('T')[0];
      if (!salesByDayMap[dateStr]) {
        salesByDayMap[dateStr] = { date: dateStr, prod: 0, serv: 0, total: 0, utility: 0 };
      }
      
      const prodSales = s.items.filter((i: any) => i.tipo === 'PRODUCTO').reduce((acc: number, i: any) => acc + i.subtotal, 0);
      const servSales = s.items.filter((i: any) => i.tipo === 'SERVICIO').reduce((acc: number, i: any) => acc + i.subtotal, 0);
      
      salesByDayMap[dateStr].prod += prodSales;
      salesByDayMap[dateStr].serv += servSales;
      salesByDayMap[dateStr].total += s.total;
      salesByDayMap[dateStr].utility += s.totalUtilidad;
    });

    const salesByDay = Object.values(salesByDayMap).sort((a, b) => a.date.localeCompare(b.date));

    res.json({
      totalSales,
      totalPurchases,
      totalUtility,
      globalMargin,
      totalStock,
      servicesSold,
      leadsGenerated,
      conversions,
      totalInvestment,
      activeCampaigns: campaigns.filter(c => c.estado === 'ACTIVA').length,
      salesByDay
    });
  });

  app.get("/api/items", (req, res) => res.json(items));
  app.post("/api/items", (req, res) => {
    const newItem = { ...req.body, id: Math.random().toString(36).substr(2, 9), createdAt: new Date().toISOString() };
    items.push(newItem);
    
    if (newItem.categoria && !categories.includes(newItem.categoria)) {
      categories.push(newItem.categoria);
    }
    
    logs.push({ id: Date.now().toString(), usuarioId: 'admin', usuarioNombre: 'Admin', accion: 'CREATE', entidad: 'ITEM', valorNuevo: JSON.stringify(newItem), timestamp: new Date().toISOString() });
    res.json(newItem);
  });

  app.put("/api/items/:id", (req, res) => {
    const index = items.findIndex(i => i.id === req.params.id);
    if (index !== -1) {
      const oldItem = items[index];
      items[index] = { ...oldItem, ...req.body };
      
      if (req.body.categoria && !categories.includes(req.body.categoria)) {
        categories.push(req.body.categoria);
      }
      
      logs.push({ id: Date.now().toString(), usuarioId: 'admin', usuarioNombre: 'Admin', accion: 'UPDATE', entidad: 'ITEM', valorAnterior: JSON.stringify(oldItem), valorNuevo: JSON.stringify(items[index]), timestamp: new Date().toISOString() });
      res.json(items[index]);
    } else {
      res.status(404).json({ error: "Not found" });
    }
  });

  app.get("/api/categories", (req, res) => res.json(categories));
  app.post("/api/categories", (req, res) => {
    const { name } = req.body;
    if (name && !categories.includes(name)) {
      categories.push(name);
      res.json({ success: true, category: name });
    } else {
      res.status(400).json({ error: "Categoría inválida o ya existe" });
    }
  });

  app.get("/api/leads", (req, res) => {
    const { vendedorId } = req.query;
    if (vendedorId) {
      res.json(leads.filter(l => l.vendedorId === vendedorId));
    } else {
      res.json(leads);
    }
  });
  app.post("/api/leads/assign", (req, res) => {
    const { leadId, vendedorId } = req.body;
    const lead = leads.find(l => l.id === leadId);
    if (lead) {
      lead.vendedorId = vendedorId;
      res.json(lead);
    } else {
      res.status(404).json({ error: "Lead no encontrado" });
    }
  });

  app.post("/api/leads", (req, res) => {
    const { nombre, email, telefono, campaña, vendedorId } = req.body;
    const newLead = {
      id: Math.random().toString(36).substr(2, 9),
      nombre,
      email,
      telefono,
      estado: 'NUEVO',
      campaña: campaña || 'Manual',
      vendedorId: vendedorId || null,
      createdAt: new Date().toISOString(),
      intentosContacto: 0,
      ultimoEvento: undefined,
      ultimoEventoFecha: undefined,
      proximaTareaFecha: undefined
    };
    leads.push(newLead);
    logs.push({ id: Date.now().toString(), usuarioId: 'system', usuarioNombre: 'System', accion: 'CREATE', entidad: 'LEAD', valorNuevo: JSON.stringify(newLead), timestamp: new Date().toISOString() });
    res.json(newLead);
  });

  app.get("/api/leads/:id/history", (req, res) => {
    const leadId = req.params.id;
    // Buscamos los logs de MANAGEMENT que tengan este leadId adentro de su structura (ya que no guardamos el entidadId root, lo hacemos string search)
    const leadLogs = logs.filter(l => l.entidad === 'LEAD' && l.accion === 'MANAGEMENT' && l.valorNuevo.includes(leadId));
    res.json(leadLogs);
  });

  app.post("/api/leads/:id/management", (req, res) => {
    const { tipoAccion, fechaProgramada, notas, vendedorId } = req.body;
    const leadId = req.params.id;
    const lead = leads.find(l => l.id === leadId);
    
    if (lead) {
      lead.intentosContacto = (lead.intentosContacto || 0) + 1;
      lead.ultimoEvento = tipoAccion;
      lead.ultimoEventoFecha = new Date().toISOString();
      
      // If the action implies a future task
      if (fechaProgramada) {
        lead.proximaTareaFecha = fechaProgramada;
        const newTask = {
          id: Math.random().toString(36).substr(2, 9),
          leadId,
          vendedorId,
          tipoAccion,
          fechaProgramada,
          estado: 'POR_EJECUTAR',
          notas,
          createdAt: new Date().toISOString()
        };
        tasks.push(newTask);
      } else {
        lead.proximaTareaFecha = undefined;
      }
      
      // Fixed the log generation to include leadId in the valorNuevo payload so we can fetch it above
      logs.push({ id: Date.now().toString(), usuarioId: vendedorId, usuarioNombre: 'Vendedor', accion: 'MANAGEMENT', entidad: 'LEAD', valorNuevo: JSON.stringify({ leadId, tipoAccion, notas }), timestamp: new Date().toISOString() });
      res.json(lead);
    } else {
      res.status(404).json({ error: "Lead no encontrado" });
    }
  });

  // Tasks endpoints
  app.get("/api/tasks", (req, res) => {
    const { vendedorId } = req.query;
    if (vendedorId) {
      res.json(tasks.filter(t => t.vendedorId === vendedorId));
    } else {
      res.json(tasks);
    }
  });
  
  app.put("/api/tasks/:id", (req, res) => {
    const taskIndex = tasks.findIndex(t => t.id === req.params.id);
    if (taskIndex !== -1) {
      tasks[taskIndex] = { ...tasks[taskIndex], ...req.body };
      res.json(tasks[taskIndex]);
    } else {
      res.status(404).json({ error: "Task not found" });
    }
  });

  app.get("/api/campaigns", (req, res) => res.json(campaigns));
  app.post("/api/campaigns/generate", async (req, res) => {
    const { prompt, giro, tamaño, ubicacion } = req.body;
    
    let generatedPrompt = `Campaña IA: ${prompt.substring(0, 20)}...`;
    let responseText = "Generado usando lógica base (API Key no configurada).";
    
    if (ai) {
      try {
        const aiPrompt = `Eres un experto estratega de marketing B2B/B2C. Necesito que crees una idea de campaña de marketing altamente efectiva basada en lo siguiente:
- Industria / Giro: ${giro || 'General'}
- Tamaño de la empresa: ${tamaño || 'Micro'}
- Ubicación: ${ubicacion || 'Global'}
- Objetivo / Idea Inicial: ${prompt}

Dame 4 párrafos cortos y directos con la estrategia creativa, las plataformas a usar y el público objetivo.`;
        
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: aiPrompt,
        });
        
        if (response.text && response.text.trim() !== '') {
            responseText = response.text;
            generatedPrompt = `Campaña Inteligente [Google AI] - ${giro} ${tamaño}`;
        }
      } catch (err) {
        console.error("Error al usar Gemini:", err);
      }
    }

    const generatedCampaign = {
      id: Math.random().toString(36).substr(2, 9),
      nombre: generatedPrompt,
      contenidoAI: responseText,
      plataformas: ['Facebook', 'Instagram', 'Google'],
      inversion: 1000,
      leads: 0,
      estado: 'PAUSADA',
      tipo: 'IA Generated',
      createdAt: new Date().toISOString()
    };
    campaigns.push(generatedCampaign);
    res.json(generatedCampaign);
  });

  app.get("/api/users", (req, res) => res.json(users.map(({password, ...u}) => u)));
  app.post("/api/users", (req, res) => {
    const newUser = { 
      ...req.body, 
      id: Math.random().toString(36).substr(2, 9),
      estado: req.body.estado || 'ACTIVO'
    };
    if (users.find(u => u.email === newUser.email)) {
      return res.status(400).json({ error: "El correo ya está registrado" });
    }
    users.push(newUser);
    logs.push({ id: Date.now().toString(), usuarioId: 'system', usuarioNombre: 'System', accion: 'CREATE', entidad: 'USER', valorNuevo: JSON.stringify({ ...newUser, password: '[REDACTED]' }), timestamp: new Date().toISOString() });
    const { password, ...safeUser } = newUser;
    res.json(safeUser);
  });
  app.put("/api/users/:id", (req, res) => {
    const i = users.findIndex(u => u.id === req.params.id);
    if (i !== -1) {
      const updatedData = { ...req.body };
      if (!updatedData.password) delete updatedData.password;
      users[i] = { ...users[i], ...updatedData };
      const { password, ...safeUser } = users[i];
      logs.push({ id: Date.now().toString(), usuarioId: 'system', usuarioNombre: 'System', accion: 'UPDATE', entidad: 'USER', valorNuevo: JSON.stringify(safeUser), timestamp: new Date().toISOString() });
      res.json(safeUser);
    } else res.status(404).send("Not found");
  });
  app.delete("/api/users/:id", (req, res) => {
    users = users.filter(u => u.id !== req.params.id);
    logs.push({ id: Date.now().toString(), usuarioId: 'system', usuarioNombre: 'System', accion: 'DELETE', entidad: 'USER', valorNuevo: `Deleted ID: ${req.params.id}`, timestamp: new Date().toISOString() });
    res.json({ success: true });
  });

  app.get("/api/departments", (req, res) => res.json(departments));
  app.post("/api/departments", (req, res) => {
    const newRecord = { ...req.body, id: `dep-${Date.now()}` };
    departments.push(newRecord);
    logs.push({ id: Date.now().toString(), usuarioId: 'system', usuarioNombre: 'System', accion: 'CREATE', entidad: 'DEPARTMENT', valorNuevo: JSON.stringify(newRecord), timestamp: new Date().toISOString() });
    res.json(newRecord);
  });
  app.put("/api/departments/:id", (req, res) => {
    const i = departments.findIndex(d => d.id === req.params.id);
    if (i !== -1) {
      departments[i] = { ...departments[i], ...req.body };
      res.json(departments[i]);
    } else res.status(404).send("Not found");
  });
  app.delete("/api/departments/:id", (req, res) => {
    departments = departments.filter(d => d.id !== req.params.id);
    res.json({ success: true });
  });

  app.get("/api/logs", (req, res) => res.json(logs));
  app.get("/api/providers", (req, res) => res.json(providers));
  
  app.get("/api/providers/:id", (req, res) => {
    const provider = providers.find(p => p.id === req.params.id);
    if (!provider) return res.status(404).json({ error: "Proveedor no encontrado" });
    
    const providerItems = items.filter(i => i.proveedorId === provider.id);
    const providerPurchases = purchases.filter(p => p.proveedorId === provider.id);
    
    res.json({
      ...provider,
      productos: providerItems,
      compras: providerPurchases
    });
  });
  app.get("/api/clients", (req, res) => {
    const { vendedorId } = req.query;
    if (vendedorId) {
      res.json(clients.filter(c => c.vendedorId === vendedorId));
    } else {
      res.json(clients);
    }
  });
  app.get("/api/purchases", (req, res) => res.json(purchases));
  let purchaseConsecutive = 1;

  app.post("/api/purchases", (req, res) => {
    const newPurchase = {
      ...req.body,
      id: `REQ-${Math.floor(Math.random() * 10000)}`,
      folio: 'PENDIENTE AUTORIZACIÓN', // Se asignará el OC-* tras aprobar
      estado: 'ESPERANDO_AUTORIZACION',
      fecha: req.body.fechaElaboracion || new Date().toISOString(),
      createdAt: new Date().toISOString()
    };
    
    // Initialize cantidadRecibida to 0 for all items
    newPurchase.items = newPurchase.items.map((i: any) => ({ ...i, cantidadRecibida: 0 }));

    purchases.push(newPurchase);
    logs.push({ id: Date.now().toString(), usuarioId: 'admin', usuarioNombre: 'Admin', accion: 'CREATE', entidad: 'PURCHASE', valorNuevo: JSON.stringify(newPurchase), timestamp: new Date().toISOString() });
    res.json(newPurchase);
  });

  app.post("/api/purchases/:id/authorize", (req, res) => {
    const purchase = purchases.find(p => p.id === req.params.id);
    if (!purchase) {
      return res.status(404).json({ error: "Compra no encontrada" });
    }

    const year = new Date().getFullYear();
    purchase.folio = `OC-${year}-${String(purchaseConsecutive).padStart(4, '0')}`;
    purchaseConsecutive++;
    purchase.estado = 'PENDIENTE'; // Ahora espera ser recibida
    
    logs.push({ id: Date.now().toString(), usuarioId: 'admin', usuarioNombre: 'Admin', accion: 'AUTHORIZE', entidad: 'PURCHASE', valorNuevo: JSON.stringify(purchase), timestamp: new Date().toISOString() });
    res.json(purchase);
  });

  app.post("/api/purchases/:id/receive", (req, res) => {
    const purchase = purchases.find(p => p.id === req.params.id);
    if (!purchase) {
      return res.status(404).json({ error: "Compra no encontrada" });
    }

    const { receivedItems } = req.body; // Array of { itemId, cantidad }
    let allFullyReceived = true;

    purchase.items.forEach((pItem: any) => {
      const received = receivedItems.find((r: any) => r.itemId === pItem.itemId);
      if (received && received.cantidad > 0) {
        pItem.cantidadRecibida = (pItem.cantidadRecibida || 0) + received.cantidad;
        
        // Update stock for the received items
        const inventoryItem = items.find(i => i.id === pItem.itemId);
        if (inventoryItem && inventoryItem.tipo === 'PRODUCTO') {
          inventoryItem.stock = (inventoryItem.stock || 0) + received.cantidad;
        }
      }
      
      if ((pItem.cantidadRecibida || 0) < pItem.cantidad) {
        allFullyReceived = false;
      }
    });

    purchase.estado = allFullyReceived ? 'RECIBIDO' : 'PARCIAL';

    logs.push({ id: Date.now().toString(), usuarioId: 'admin', usuarioNombre: 'Admin', accion: 'RECEIVE_PARTIAL', entidad: 'PURCHASE', valorNuevo: JSON.stringify(purchase), timestamp: new Date().toISOString() });
    res.json(purchase);
  });
  app.get("/api/config", (req, res) => res.json(companyConfig));
  app.post("/api/config", (req, res) => {
    companyConfig = { ...companyConfig, ...req.body };
    res.json(companyConfig);
  });

  // Social Connections
  app.get("/api/social/status", (req, res) => res.json(socialConnections));

  app.post("/api/social/token", (req, res) => {
    const { platform, token } = req.body;
    if (!platform || !token) {
      return res.status(400).json({ error: "Plataforma y token son requeridos" });
    }
    
    if (socialConnections[platform as keyof typeof socialConnections]) {
      socialConnections[platform as keyof typeof socialConnections] = {
        connected: true,
        accountName: `Cuenta Vinculada (${platform} - Manual)`,
        accessToken: token
      };
      res.json({ success: true, message: "Token guardado correctamente" });
    } else {
      res.status(400).json({ error: "Plataforma no soportada" });
    }
  });

  app.get("/api/social/connect/:platform", (req, res) => {
    const { platform } = req.params;
    const redirectUri = `${req.protocol}://${req.get('host')}/api/social/callback/${platform}`;
    
    let authUrl = '';
    
    if (platform === 'facebook') {
      const clientId = process.env.FACEBOOK_CLIENT_ID;
      if (!clientId) return res.status(400).send("Falta configurar FACEBOOK_CLIENT_ID en las variables de entorno (Settings > Environment Variables).");
      authUrl = `https://www.facebook.com/v18.0/dialog/oauth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=public_profile,email`;
    } else if (platform === 'instagram') {
      const clientId = process.env.INSTAGRAM_CLIENT_ID;
      if (!clientId) return res.status(400).send("Falta configurar INSTAGRAM_CLIENT_ID en las variables de entorno (Settings > Environment Variables).");
      authUrl = `https://api.instagram.com/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=user_profile,user_media&response_type=code`;
    } else if (platform === 'google') {
      const clientId = process.env.GOOGLE_CLIENT_ID;
      if (!clientId) return res.status(400).send("Falta configurar GOOGLE_CLIENT_ID en las variables de entorno (Settings > Environment Variables).");
      authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=https://www.googleapis.com/auth/business.manage`;
    } else if (platform === 'tiktok') {
      const clientKey = process.env.TIKTOK_CLIENT_KEY;
      if (!clientKey) return res.status(400).send("Falta configurar TIKTOK_CLIENT_KEY en las variables de entorno (Settings > Environment Variables).");
      
      // La API de TikTok ahora requiere PKCE por motivos de seguridad
      const state = Math.random().toString(36).substring(7);
      const codeChallenge = 'mastermarketingchallenge123456789012345678901234567890'; // En producción esto se hashea con S256
      
      authUrl = `https://www.tiktok.com/v2/auth/authorize/?client_key=${clientKey}&response_type=code&scope=user.info.basic,video.publish&redirect_uri=${encodeURIComponent(redirectUri)}&state=${state}&code_challenge=${codeChallenge}&code_challenge_method=plain`;
    } else {
      return res.status(400).send("Plataforma no soportada");
    }

    res.redirect(authUrl);
  });

  app.get("/api/social/callback/:platform", async (req, res) => {
    const { platform } = req.params;
    const { code, error } = req.query;

    if (error) {
      return res.status(400).send(`Error de autorización: ${error}`);
    }

    if (code && socialConnections[platform as keyof typeof socialConnections]) {
      const redirectUri = `${req.protocol}://${req.get('host')}/api/social/callback/${platform}`;
      let accountName = `Cuenta Vinculada (${platform})`;
      let accessToken = '';

      try {
        if (platform === 'facebook') {
          const clientId = process.env.FACEBOOK_CLIENT_ID;
          const clientSecret = process.env.FACEBOOK_CLIENT_SECRET;
          
          if (!clientId || !clientSecret) {
            return res.status(400).send("Falta FACEBOOK_CLIENT_SECRET en las variables de entorno para intercambiar el token.");
          }

          // 1. Intercambiar code por access_token real en la API de Graph de Facebook
          const tokenResponse = await fetch(`https://graph.facebook.com/v18.0/oauth/access_token?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&client_secret=${clientSecret}&code=${code}`);
          const tokenData = await tokenResponse.json();

          if (tokenData.error) {
            return res.status(400).send(`Error obteniendo token de Facebook: ${tokenData.error.message}`);
          }

          accessToken = tokenData.access_token;

          // 2. Obtener perfil del usuario para mostrar su nombre real
          const profileResponse = await fetch(`https://graph.facebook.com/me?access_token=${accessToken}`);
          const profileData = await profileResponse.json();
          
          if (profileData.name) {
            accountName = profileData.name;
          }
        } else {
          // Para las otras plataformas, la estructura es similar.
          // Requieren sus propios endpoints de token exchange.
        }

        // Guardar la conexión y el token real
        (socialConnections as any)[platform] = {
          connected: true,
          accountName: accountName,
          accessToken: accessToken
        };

        res.send(`
          <html>
            <body style="font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; background: #f8fafc;">
              <div style="background: white; padding: 2rem; border-radius: 1rem; shadow: 0 10px 15px -3px rgba(0,0,0,0.1); text-align: center;">
                <h1 style="color: #10b981;">¡Conexión Exitosa!</h1>
                <p style="color: #64748b;">Tu cuenta <strong>${accountName}</strong> ha sido vinculada correctamente.</p>
                <button onclick="window.close()" style="background: #2563eb; color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 0.5rem; cursor: pointer; font-weight: bold; margin-top: 1rem;">
                  Cerrar Ventana
                </button>
              </div>
              <script>
                setTimeout(() => {
                  if (window.opener) {
                    window.opener.postMessage('social_connected', '*');
                  }
                  window.close();
                }, 2000);
              </script>
            </body>
          </html>
        `);
      } catch (err) {
        console.error("Error en el intercambio de token:", err);
        res.status(500).send("Error interno al procesar la conexión con la red social.");
      }
    } else {
      res.status(400).send("Error en la conexión o código no recibido.");
    }
  });

  app.post("/api/social/post", async (req, res) => {
    const { content, platforms: selectedPlatforms } = req.body;
    
    // Validate connections
    const disconnected = selectedPlatforms.filter((p: string) => !socialConnections[p as keyof typeof socialConnections]?.connected);
    if (disconnected.length > 0) {
      return res.status(400).json({ error: `Las siguientes plataformas no están conectadas: ${disconnected.join(', ')}` });
    }

    // Simulate real API calls to each platform
    console.log(`Publicando en ${selectedPlatforms.join(', ')}: ${content}`);
    await new Promise(resolve => setTimeout(resolve, 1500));

    res.json({ success: true, message: "Publicado correctamente en todas las redes" });
  });

  // Auto-reply for leads
  app.post("/api/leads/auto-reply", (req, res) => {
    const { leadId, message } = req.body;
    const lead = leads.find(l => l.id === leadId);
    if (lead) {
      logs.push({
        id: Date.now().toString(),
        usuarioId: 'system',
        usuarioNombre: 'IA Auto-Reply',
        accion: 'REPLY',
        entidad: 'LEAD',
        valorNuevo: `Respuesta enviada a ${lead.email}: ${message}`,
        timestamp: new Date().toISOString()
      });
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "Lead no encontrado" });
    }
  });

  app.post("/api/sales", (req, res) => {
    const { clienteId, clienteNombre, isLead, items: saleItems, total, totalUtilidad, vendedorId, tipoPago, descuento, tipoDocumento, estado } = req.body;
    
    let finalClienteId = clienteId;

    if (isLead && ["COMPLETADA", "APROBADA"].includes(estado)) {
      // Auto-convert lead to client
      const leadIndex = leads.findIndex(l => l.id === clienteId);
      if (leadIndex !== -1) {
        const lead = leads[leadIndex];
        lead.estado = 'CONVERTIDO';
        // Check if already exist to prevent dupes (naive check)
        const exist = clients.find(c => c.email === lead.email);
        if (!exist) {
          const newClient = {
            id: `cli-${Date.now()}`,
            nombre: lead.nombre,
            email: lead.email,
            telefono: lead.telefono,
            compania: '',
            rfc: '',
            direccion: '',
            tipo: 'PROSPECTO_CONVERTIDO',
            credito_limite: 0,
            dias_credito: 0,
            saldo: 0,
            createdAt: new Date().toISOString()
          };
          clients.push(newClient);
          finalClienteId = newClient.id;
          logs.push({ id: Date.now().toString(), usuarioId: vendedorId, usuarioNombre: 'Sistema', accion: 'CREATE', entidad: 'CLIENT', valorNuevo: JSON.stringify(newClient), timestamp: new Date().toISOString() });
        } else {
          finalClienteId = exist.id;
        }
      }
    }

    // Validate stock for products only if it's a VENTA and COMPLETADA
    if (tipoDocumento === 'VENTA' && estado === 'COMPLETADA') {
      for (const item of saleItems) {
        if (item.tipo === 'PRODUCTO') {
          const dbItem = items.find(i => i.id === item.itemId);
          if (!dbItem || (dbItem.stock || 0) < item.cantidad) {
            return res.status(400).json({ error: `Stock insuficiente para ${item.nombre}` });
          }
        }
      }

      // Process sale (reduce stock)
      for (const item of saleItems) {
        if (item.tipo === 'PRODUCTO') {
          const dbItem = items.find(i => i.id === item.itemId);
          if (dbItem) dbItem.stock = (dbItem.stock || 0) - item.cantidad;
        }
      }
    }

    const newSale = {
      id: Math.random().toString(36).substr(2, 9),
      clienteId: finalClienteId,
      clienteNombre,
      items: saleItems,
      total,
      totalUtilidad,
      vendedorId,
      tipoPago: tipoPago || 'CONTADO',
      descuento: descuento || 0,
      tipoDocumento: tipoDocumento || 'VENTA',
      estado: estado || 'COMPLETADA',
      createdAt: new Date().toISOString()
    };
    sales.push(newSale);
    logs.push({ id: Date.now().toString(), usuarioId: vendedorId, usuarioNombre: 'Vendedor', accion: 'SALE', entidad: 'SALE', valorNuevo: JSON.stringify(newSale), timestamp: new Date().toISOString() });
    res.json(newSale);
  });

  app.get("/api/departments", (req, res) => res.json(departments));
  app.post("/api/departments", (req, res) => {
    const newRecord = { ...req.body, id: `dep-${Date.now()}` };
    departments.push(newRecord);
    logs.push({ id: Date.now().toString(), usuarioId: 'system', usuarioNombre: 'System', accion: 'CREATE', entidad: 'DEPARTMENT', valorNuevo: JSON.stringify(newRecord), timestamp: new Date().toISOString() });
    res.json(newRecord);
  });
  app.put("/api/departments/:id", (req, res) => {
    const i = departments.findIndex(d => d.id === req.params.id);
    if (i !== -1) {
      departments[i] = { ...departments[i], ...req.body };
      res.json(departments[i]);
    } else res.status(404).send("Not found");
  });
  app.delete("/api/departments/:id", (req, res) => {
    departments = departments.filter(d => d.id !== req.params.id);
    res.json({ success: true });
  });


  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
