const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/database');
const { sendWelcomeEmail } = require('../email/mailer');

function generatePassword(length = 10) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#';
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

router.post('/', async (req, res) => {
  const { name, email, paymentMethod } = req.body;

  if (!name || !email || !paymentMethod) {
    return res.status(400).json({ error: 'Preencha todos os campos obrigatórios.' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'E-mail inválido.' });
  }

  try {
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingUser) {
      return res.status(409).json({ error: 'Este e-mail já possui uma conta. Acesse o painel de downloads.' });
    }

    const plainPassword = generatePassword();
    const hashedPassword = await bcrypt.hash(plainPassword, 12);
    const orderId = uuidv4().split('-')[0].toUpperCase();

    const userResult = db.prepare(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)'
    ).run(name.trim(), email.toLowerCase().trim(), hashedPassword);

    db.prepare(
      'INSERT INTO orders (order_id, user_id, amount, status, payment_method) VALUES (?, ?, ?, ?, ?)'
    ).run(orderId, userResult.lastInsertRowid, 47.0, 'completed', paymentMethod);

    try {
      await sendWelcomeEmail({ name: name.trim(), email: email.toLowerCase().trim(), password: plainPassword, orderId });
    } catch (emailErr) {
      console.error('Erro ao enviar e-mail:', emailErr.message);
    }

    res.json({
      success: true,
      message: 'Compra realizada com sucesso! Verifique seu e-mail.',
      orderId,
    });
  } catch (err) {
    console.error('Erro no checkout:', err);
    res.status(500).json({ error: 'Erro interno. Tente novamente.' });
  }
});

module.exports = router;
