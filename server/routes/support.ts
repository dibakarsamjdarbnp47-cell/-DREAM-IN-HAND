import { Router } from 'express';
import { db, recordAuditLog } from '../db.ts';
import { optionalAuth, requireAuth } from '../authMiddleware.ts';
import { isValidEmail } from '../security.ts';

export const supportRouter = Router();

supportRouter.post('/tickets', optionalAuth, (req, res) => {
  const { name, email, mobile, category = 'General Inquiry', subject, message } =
    req.body as Record<string, string>;

  if (!name || name.trim().length < 2) {
    res.status(400).json({ error: 'Name is required.' });
    return;
  }
  if (!email || !isValidEmail(email)) {
    res.status(400).json({ error: 'Valid email is required.' });
    return;
  }
  if (!mobile || mobile.replace(/\D/g, '').length < 10) {
    res.status(400).json({ error: 'Valid mobile number is required.' });
    return;
  }
  if (!subject || !message) {
    res.status(400).json({ error: 'Subject and message are required.' });
    return;
  }

  const ticketNumber = `WVDH-TKT-${Date.now().toString().slice(-6)}-${Math.random()
    .toString(36)
    .slice(2, 5)
    .toUpperCase()}`;

  const info = db
    .prepare(
      `INSERT INTO support_tickets (ticket_number, user_id, name, email, mobile, category, subject, message)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      ticketNumber,
      req.authUser?.id ?? null,
      name.trim(),
      email.trim().toLowerCase(),
      mobile.trim(),
      category.trim(),
      subject.trim(),
      message.trim()
    );

  recordAuditLog({
    actorUserId: req.authUser?.id ?? null,
    actorEmail: email.trim().toLowerCase(),
    action: 'SUPPORT_TICKET_CREATED',
    entityType: 'support_tickets',
    entityId: Number(info.lastInsertRowid),
    details: { ticketNumber, category },
    ipAddress: req.ip,
  });

  res.status(201).json({
    ticketNumber,
    message: 'Your ticket has been registered. Save your ticket number for tracking.',
  });
});

supportRouter.get('/tickets/track', (req, res) => {
  const ticketNumber = String(req.query.ticketNumber || '').trim().toUpperCase();
  const email = String(req.query.email || '').trim().toLowerCase();

  if (!ticketNumber || !email) {
    res.status(400).json({ error: 'Ticket number and email address are required to track.' });
    return;
  }

  const ticket = db
    .prepare(
      `SELECT ticket_number, category, subject, message, status, admin_reply, created_at, updated_at
       FROM support_tickets
       WHERE upper(ticket_number) = ? AND lower(email) = ?`
    )
    .get(ticketNumber, email);

  if (!ticket) {
    res.status(404).json({ error: 'No matching ticket found.' });
    return;
  }

  res.json({ ticket });
});

supportRouter.get('/tickets/my', requireAuth, (req, res) => {
  const tickets = db
    .prepare('SELECT * FROM support_tickets WHERE user_id = ? ORDER BY created_at DESC')
    .all(req.authUser!.id);
  res.json({ tickets });
});
