import crypto from 'crypto';
import { Router } from 'express';
import { db, recordAuditLog } from '../db.ts';
import { optionalAuth, requireAuth } from '../authMiddleware.ts';
import { creditMemberBvAndPropagate } from '../bvEngine.ts';
import { isValidEmail, isValidMobile } from '../security.ts';

export const ecommerceRouter = Router();

ecommerceRouter.get('/products', (req, res) => {
  const category = String(req.query.category || '').trim();
  const rows = category
    ? db
        .prepare('SELECT * FROM products WHERE is_active = 1 AND category = ? ORDER BY id ASC')
        .all(category)
    : db.prepare('SELECT * FROM products WHERE is_active = 1 ORDER BY id ASC').all();
  res.json({ products: rows });
});

ecommerceRouter.post('/orders', optionalAuth, (req, res) => {
  const {
    items,
    customerName,
    customerPhone,
    customerEmail,
    shippingAddress,
    city,
    pinCode,
    paymentMethod = 'bank_transfer_pending',
  } = req.body as {
    items?: Array<{ productId: number; quantity: number }>;
    customerName?: string;
    customerPhone?: string;
    customerEmail?: string;
    shippingAddress?: string;
    city?: string;
    pinCode?: string;
    paymentMethod?: string;
  };

  if (!Array.isArray(items) || items.length === 0) {
    res.status(400).json({ error: 'Cart is empty.' });
    return;
  }
  if (!customerName || customerName.trim().length < 2) {
    res.status(400).json({ error: 'Customer name is required.' });
    return;
  }
  if (!customerPhone || !isValidMobile(customerPhone)) {
    res.status(400).json({ error: 'Valid 10-digit phone number is required.' });
    return;
  }
  if (!customerEmail || !isValidEmail(customerEmail)) {
    res.status(400).json({ error: 'Valid email address is required.' });
    return;
  }
  if (!shippingAddress || !city || !pinCode) {
    res.status(400).json({ error: 'Complete shipping address, city, and PIN code are required.' });
    return;
  }

  const authUser = req.authUser;
  const isDistributor = Boolean(authUser?.memberId);

  try {
    const orderResult = db.transaction(() => {
      let totalMrp = 0;
      let totalPaid = 0;
      let totalBv = 0;

      const preparedItems: Array<{
        productId: number;
        name: string;
        quantity: number;
        unitPrice: number;
        unitMrp: number;
        unitBv: number;
        lineTotal: number;
        lineBv: number;
      }> = [];

      for (const item of items) {
        const qty = Math.floor(Number(item.quantity));
        if (!Number.isFinite(qty) || qty <= 0) {
          throw new Error('Invalid product quantity.');
        }

        const prod = db
          .prepare('SELECT * FROM products WHERE id = ? AND is_active = 1')
          .get(item.productId) as
          | {
              id: number;
              name: string;
              mrp: number;
              distributor_price: number;
              bv: number;
              stock: number;
            }
          | undefined;

        if (!prod) {
          throw new Error(`Product #${item.productId} not found.`);
        }
        if (prod.stock < qty) {
          throw new Error(`Insufficient stock for ${prod.name}. Available: ${prod.stock}.`);
        }

        const unitPrice = isDistributor ? prod.distributor_price : prod.mrp;
        const lineTotal = Number((unitPrice * qty).toFixed(2));
        const lineBv = isDistributor ? Number((prod.bv * qty).toFixed(2)) : 0;

        totalMrp += prod.mrp * qty;
        totalPaid += lineTotal;
        totalBv += lineBv;

        db.prepare('UPDATE products SET stock = stock - ?, updated_at = datetime(\'now\') WHERE id = ?').run(
          qty,
          prod.id
        );

        preparedItems.push({
          productId: prod.id,
          name: prod.name,
          quantity: qty,
          unitPrice,
          unitMrp: prod.mrp,
          unitBv: isDistributor ? prod.bv : 0,
          lineTotal,
          lineBv,
        });
      }

      const orderNumber = `WVDH-ORD-${Date.now().toString().slice(-8)}-${Math.random()
        .toString(36)
        .slice(2, 5)
        .toUpperCase()}`;

      const info = db
        .prepare(
          `INSERT INTO orders (
            order_number, user_id, member_id, customer_name, customer_phone, customer_email,
            shipping_address, city, pin_code, total_mrp, total_paid, total_bv,
            payment_method, payment_status, delivery_status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'placed')`
        )
        .run(
          orderNumber,
          authUser?.id ?? null,
          authUser?.memberId ?? null,
          customerName.trim(),
          customerPhone.replace(/\D/g, '').slice(-10),
          customerEmail.trim().toLowerCase(),
          shippingAddress.trim(),
          city.trim(),
          pinCode.trim(),
          Number(totalMrp.toFixed(2)),
          Number(totalPaid.toFixed(2)),
          Number(totalBv.toFixed(2)),
          paymentMethod
        );

      const orderId = Number(info.lastInsertRowid);
      const insertItem = db.prepare(
        `INSERT INTO order_items (
          order_id, product_id, product_name, quantity, unit_price, unit_mrp, unit_bv, line_total, line_bv
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );

      for (const line of preparedItems) {
        insertItem.run(
          orderId,
          line.productId,
          line.name,
          line.quantity,
          line.unitPrice,
          line.unitMrp,
          line.unitBv,
          line.lineTotal,
          line.lineBv
        );
      }

      return { orderId, orderNumber, totalPaid, totalBv, totalMrp };
    })();

    // Note: BV and Retail Profit are credited when payment is verified by Razorpay or Admin approval!
    recordAuditLog({
      actorUserId: authUser?.id ?? null,
      actorEmail: customerEmail.trim().toLowerCase(),
      actorRole: authUser?.role ?? 'guest_customer',
      action: 'ORDER_CREATED',
      entityType: 'orders',
      entityId: orderResult.orderId,
      details: { orderNumber: orderResult.orderNumber, totalPaid: orderResult.totalPaid },
      ipAddress: req.ip,
    });

    res.status(201).json({
      order: orderResult,
      message: 'Order recorded. Payment verification pending before BV & dispatch activation.',
    });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : 'Unable to place order.',
    });
  }
});

ecommerceRouter.get('/orders/my', requireAuth, (req, res) => {
  const user = req.authUser!;
  const orders = db
    .prepare(
      `SELECT * FROM orders
       WHERE user_id = ? OR (member_id IS NOT NULL AND member_id = ?)
       ORDER BY created_at DESC`
    )
    .all(user.id, user.memberId ?? -1);
  res.json({ orders });
});

ecommerceRouter.get('/orders/:orderNumber/invoice', optionalAuth, (req, res) => {
  const order = db
    .prepare('SELECT * FROM orders WHERE order_number = ?')
    .get(req.params.orderNumber) as
    | { id: number; user_id: number | null; member_id: number | null }
    | undefined;

  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  const user = req.authUser;
  const isAdmin = user && ['super_admin', 'admin', 'regional_manager'].includes(user.role);
  if (
    order.user_id !== null &&
    !isAdmin &&
    user?.id !== order.user_id &&
    user?.memberId !== order.member_id
  ) {
    res.status(403).json({ error: 'Access denied to this invoice.' });
    return;
  }

  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
  res.json({ order, items });
});

ecommerceRouter.get('/payments/razorpay/status', (_req, res) => {
  const configured = Boolean(
    process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim()
  );
  res.json({
    configured,
    mode: configured ? 'live_credentials_present' : 'pending_merchant_configuration',
  });
});

ecommerceRouter.post('/payments/razorpay/create-order', requireAuth, async (req, res) => {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) {
    res.status(503).json({
      error: 'Razorpay merchant credentials are not configured on the server yet.',
    });
    return;
  }

  const { orderNumber } = req.body as { orderNumber?: string };
  const order = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(orderNumber || '') as
    | { id: number; total_paid: number; order_number: string; user_id: number | null }
    | undefined;

  if (!order || (order.user_id && order.user_id !== req.authUser!.id)) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  try {
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const resp = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(order.total_paid * 100),
        currency: 'INR',
        receipt: order.order_number,
      }),
    });

    const data = (await resp.json()) as { id?: string; error?: { description?: string } };
    if (!resp.ok || !data.id) {
      res.status(502).json({ error: data.error?.description || 'Razorpay order creation failed.' });
      return;
    }

    db.prepare('UPDATE orders SET razorpay_order_id = ? WHERE id = ?').run(data.id, order.id);
    res.json({ razorpayOrderId: data.id, amountPaise: Math.round(order.total_paid * 100), keyId });
  } catch {
    res.status(502).json({ error: 'Unable to reach Razorpay gateway.' });
  }
});

ecommerceRouter.post('/payments/razorpay/verify', requireAuth, (req, res) => {
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keySecret) {
    res.status(503).json({ error: 'Razorpay verification secret is not configured.' });
    return;
  }

  const { orderNumber, razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    req.body as Record<string, string>;

  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (!razorpay_signature || expected !== razorpay_signature) {
    res.status(400).json({ error: 'Payment signature verification failed.' });
    return;
  }

  const order = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(orderNumber) as
    | {
        id: number;
        member_id: number | null;
        total_bv: number;
        total_mrp: number;
        total_paid: number;
        payment_status: string;
      }
    | undefined;

  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  if (order.payment_status === 'verified') {
    res.json({ ok: true, message: 'Payment already verified.' });
    return;
  }

  db.prepare(
    `UPDATE orders
     SET payment_status = 'verified', razorpay_payment_id = ?, delivery_status = 'packed'
     WHERE id = ?`
  ).run(razorpay_payment_id, order.id);

  if (order.member_id && order.total_bv > 0) {
    creditMemberBvAndPropagate({
      memberId: order.member_id,
      bvAmount: order.total_bv,
      sourceType: 'order',
      referenceId: orderNumber,
      notes: `Verified order ${orderNumber}`,
      actorUserId: req.authUser!.id,
    });
  }

  res.json({ ok: true, message: 'Payment verified and BV credited.' });
});
