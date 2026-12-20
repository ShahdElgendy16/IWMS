// IWMS live-demo API (Vercel serverless function).
// Production uses the Express + MongoDB backend in IWMS-backend/.
// This demo serves seeded users/sample data only; nothing persists.
// Demo password for every role: demo1234
const DEMO_USERS = {
  manager: { role: 'manager', name: 'Demo Manager', email: 'manager@iwms.demo' },
  sales: { role: 'sales', name: 'Demo Sales', email: 'sales@iwms.demo' },
  inventory: { role: 'inventory', name: 'Demo Inventory', email: 'inventory@iwms.demo' },
  accounting: { role: 'accounting', name: 'Demo Accounting', email: 'accounting@iwms.demo' },
  technician: { role: 'technician', name: 'Demo Technician', email: 'technician@iwms.demo' },
};
const DEMO_PASSWORD = 'demo1234';
const now = new Date().toISOString();
const SAMPLE = {
  orders: [
    { _id: 'demo-order-1', id: 'demo-order-1', orderNumber: 'ORD-1001', customerName: 'Demo Customer', customer: 'Demo Customer', status: 'in-production', total: 12500, totalAmount: 12500, createdAt: now, updatedAt: now, items: [] },
    { _id: 'demo-order-2', id: 'demo-order-2', orderNumber: 'ORD-1002', customerName: 'Sample Client', customer: 'Sample Client', status: 'pending', total: 8400, totalAmount: 8400, createdAt: now, updatedAt: now, items: [] },
  ],
  inventory: [
    { _id: 'demo-item-1', id: 'demo-item-1', name: 'Tempered glass sheet 10mm', sku: 'GLS-10', quantity: 42, stock: 42, unit: 'sheet', price: 950, createdAt: now, updatedAt: now },
    { _id: 'demo-item-2', id: 'demo-item-2', name: 'Aluminum frame profile', sku: 'ALU-FR', quantity: 120, stock: 120, unit: 'piece', price: 180, createdAt: now, updatedAt: now },
  ],
  products: [
    { _id: 'demo-product-1', id: 'demo-product-1', name: 'Glass door', price: 6500, createdAt: now, updatedAt: now },
    { _id: 'demo-product-2', id: 'demo-product-2', name: 'Shower cabin', price: 9800, createdAt: now, updatedAt: now },
  ],
  customers: [{ _id: 'demo-customer-1', id: 'demo-customer-1', name: 'Demo Customer', email: 'customer@iwms.demo', phone: '', createdAt: now, updatedAt: now }],
  users: Object.entries(DEMO_USERS).map(([userId, u]) => ({ _id: 'demo-' + userId, id: 'demo-' + userId, userId, ...u, createdAt: now, updatedAt: now })),
  invoices: [{ _id: 'demo-invoice-1', id: 'demo-invoice-1', invoiceNumber: 'INV-1001', amount: 12500, total: 12500, status: 'paid', createdAt: now, updatedAt: now }],
  transactions: [{ _id: 'demo-tx-1', id: 'demo-tx-1', type: 'income', amount: 12500, description: 'Demo order payment', createdAt: now, updatedAt: now }],
  production: [{ _id: 'demo-prod-1', id: 'demo-prod-1', orderNumber: 'ORD-1001', status: 'cutting', stage: 'cutting', createdAt: now, updatedAt: now }],
};
function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}
async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch { return {}; } }
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8');
  try { return raw ? JSON.parse(raw) : {}; } catch { return {}; }
}
export default async function handler(req, res) {
  const url = new URL(req.url, 'http://localhost');
  // Nested routes arrive via the vercel.json rewrite as ?__path=auth/login
  const path = url.searchParams.get('__path') || url.pathname.replace(/^\/api\/?/, '');
  const parts = path.split('/').filter(Boolean);
  if (parts[0] === 'auth' && req.method === 'POST') {
    const body = await readBody(req);
    const rawId = String(body.userId || body.email || body.username || '').trim().toLowerCase();
    const key = rawId.replace(/@.*$/, '');
    const user = DEMO_USERS[key];
    if (!user || String(body.password || '') !== DEMO_PASSWORD) {
      return send(res, 401, { success: false, message: 'Invalid demo credentials. Use manager, sales, inventory, accounting or technician with password demo1234.' });
    }
    const session = { userId: key, name: user.name, email: user.email, role: user.role, token: 'demo-token-' + user.role };
    return send(res, 200, { success: true, message: 'Demo login successful', ...session, data: session });
  }
  if (parts[0] === 'auth') {
    return send(res, 200, { success: true, userId: 'manager', name: 'Demo Manager', email: 'manager@iwms.demo', role: 'manager' });
  }
  if (req.method === 'GET') {
    const key = parts[0];
    if (key && SAMPLE[key]) {
      if (parts[1]) {
        const found = SAMPLE[key].find((x) => x._id === parts[1] || x.id === parts[1]) || SAMPLE[key][0];
        return send(res, 200, { success: true, data: found, ...found });
      }
      return send(res, 200, { success: true, data: SAMPLE[key], count: SAMPLE[key].length });
    }
    if (/stat|dashboard|summary|report|overview|analytics/i.test(path)) {
      return send(res, 200, { success: true, data: { totalOrders: 2, totalRevenue: 20900, totalCustomers: 1, totalProducts: 2, pendingOrders: 1, inProduction: 1, lowStockItems: 0, revenue: 20900, orders: 2, customers: 1 } });
    }
    return send(res, 200, { success: true, data: [] });
  }
  const body = await readBody(req);
  const created = { _id: 'demo-' + Date.now(), id: 'demo-' + Date.now(), ...body, createdAt: now, updatedAt: now };
  return send(res, req.method === 'POST' ? 201 : 200, { success: true, message: 'Demo mode: change accepted but not persisted.', data: created, ...created });
}
