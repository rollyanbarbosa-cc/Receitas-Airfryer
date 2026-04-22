const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const SITE_URL = process.env.SITE_URL || 'http://localhost:3000';
const FROM = process.env.EMAIL_FROM || 'Receitas Airfryer <noreply@receitasairfryer.com.br>';

async function sendWelcomeEmail({ name, email, password, orderId }) {
  const html = `
  <!DOCTYPE html>
  <html lang="pt-BR">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Acesso às suas Receitas Airfryer</title>
    <style>
      body { margin: 0; padding: 0; background-color: #f4f4f4; font-family: 'Segoe UI', Arial, sans-serif; }
      .container { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.12); }
      .header { background: linear-gradient(135deg, #FF6B35 0%, #FF3D00 100%); padding: 40px 32px; text-align: center; }
      .header h1 { color: #fff; margin: 0; font-size: 28px; font-weight: 800; letter-spacing: -0.5px; }
      .header p { color: rgba(255,255,255,0.9); margin: 8px 0 0; font-size: 16px; }
      .body { padding: 40px 32px; }
      .body h2 { color: #1a1a1a; font-size: 22px; margin: 0 0 16px; }
      .body p { color: #555; line-height: 1.7; font-size: 15px; margin: 0 0 16px; }
      .credentials { background: #fff8f5; border: 2px solid #FF6B35; border-radius: 10px; padding: 24px; margin: 24px 0; }
      .credentials p { margin: 0 0 10px; font-size: 15px; color: #333; }
      .credentials p:last-child { margin: 0; }
      .credentials strong { color: #FF3D00; font-size: 17px; }
      .btn { display: block; width: fit-content; margin: 28px auto; padding: 16px 40px; background: linear-gradient(135deg, #FF6B35, #FF3D00); color: #fff; text-decoration: none; border-radius: 50px; font-size: 18px; font-weight: 700; text-align: center; }
      .divider { border: none; border-top: 1px solid #eee; margin: 28px 0; }
      .footer { background: #f9f9f9; padding: 24px 32px; text-align: center; border-top: 1px solid #eee; }
      .footer p { color: #999; font-size: 13px; margin: 0; line-height: 1.6; }
      .highlight { background: #FF6B35; color: white; padding: 2px 8px; border-radius: 4px; font-weight: 700; }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>🔥 Receitas Airfryer</h1>
        <p>Seu acesso está pronto!</p>
      </div>
      <div class="body">
        <h2>Olá, ${name}! 🎉</h2>
        <p>
          Sua compra foi confirmada com sucesso! Pedido <span class="highlight">#${orderId}</span>.
          Abaixo estão seus dados de acesso para baixar todas as suas receitas exclusivas:
        </p>
        <div class="credentials">
          <p>🔐 <strong>Seus dados de acesso:</strong></p>
          <p>📧 <strong>E-mail:</strong> ${email}</p>
          <p>🔑 <strong>Senha:</strong> ${password}</p>
        </div>
        <p>Clique no botão abaixo para acessar seu painel e baixar todas as receitas agora mesmo:</p>
        <a href="${SITE_URL}/acesso" class="btn">Acessar Meu Painel →</a>
        <hr class="divider">
        <p style="font-size:13px; color:#999;">
          Por segurança, recomendamos que você altere sua senha após o primeiro acesso.<br>
          Guarde este e-mail em um lugar seguro com suas credenciais.
        </p>
      </div>
      <div class="footer">
        <p>© 2025 Receitas Airfryer. Todos os direitos reservados.</p>
        <p>Este e-mail foi enviado para <strong>${email}</strong> após a confirmação do seu pedido.</p>
      </div>
    </div>
  </body>
  </html>`;

  return transporter.sendMail({
    from: FROM,
    to: email,
    subject: '🔥 Seu acesso às Receitas Airfryer está pronto!',
    html,
    text: `Olá ${name}! Sua compra foi confirmada. Pedido #${orderId}.\n\nDados de acesso:\nE-mail: ${email}\nSenha: ${password}\n\nAcesse: ${SITE_URL}/acesso`,
  });
}

async function sendPasswordResetEmail({ name, email, resetLink }) {
  const html = `
  <!DOCTYPE html>
  <html lang="pt-BR">
  <head>
    <meta charset="UTF-8">
    <style>
      body { margin: 0; padding: 0; background: #f4f4f4; font-family: 'Segoe UI', Arial, sans-serif; }
      .container { max-width: 600px; margin: 40px auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.12); }
      .header { background: linear-gradient(135deg, #FF6B35, #FF3D00); padding: 40px 32px; text-align: center; }
      .header h1 { color: #fff; margin: 0; font-size: 26px; font-weight: 800; }
      .body { padding: 40px 32px; }
      .body p { color: #555; line-height: 1.7; font-size: 15px; }
      .btn { display: block; width: fit-content; margin: 28px auto; padding: 16px 40px; background: linear-gradient(135deg, #FF6B35, #FF3D00); color: #fff; text-decoration: none; border-radius: 50px; font-size: 17px; font-weight: 700; }
      .footer { padding: 20px 32px; text-align: center; border-top: 1px solid #eee; }
      .footer p { color: #999; font-size: 13px; }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header"><h1>🔑 Redefinir Senha</h1></div>
      <div class="body">
        <p>Olá, <strong>${name}</strong>!</p>
        <p>Recebemos uma solicitação para redefinir a senha da sua conta. Clique no botão abaixo para criar uma nova senha:</p>
        <a href="${resetLink}" class="btn">Redefinir Minha Senha</a>
        <p style="font-size:13px; color:#999;">Este link expira em <strong>1 hora</strong>. Se você não solicitou a redefinição de senha, ignore este e-mail.</p>
      </div>
      <div class="footer"><p>© 2025 Receitas Airfryer</p></div>
    </div>
  </body>
  </html>`;

  return transporter.sendMail({
    from: FROM,
    to: email,
    subject: '🔑 Redefinição de senha - Receitas Airfryer',
    html,
    text: `Olá ${name}! Acesse o link para redefinir sua senha: ${resetLink} (válido por 1 hora)`,
  });
}

module.exports = { sendWelcomeEmail, sendPasswordResetEmail };
