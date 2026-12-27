import nodemailer from 'nodemailer'

// Email is sent through any SMTP account. For Gmail, SMTP_PASS is an "app password", not the normal one.
export const mailReady = () => Boolean(process.env.SMTP_USER && process.env.SMTP_PASS)

export async function sendResetLink(to, link, minutes) {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com'
  const port = Number(process.env.SMTP_PORT) || 465
  const transport = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    requireTLS: port !== 465 && host !== 'localhost',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: 10_000,
    socketTimeout: 10_000,
  })
  await transport.sendMail({
    from: process.env.MAIL_FROM || `"Sheila May's Blossoms" <${process.env.SMTP_USER}>`,
    to,
    subject: 'Reset your password',
    text: `Open this link to choose a new password:\n${link}\n\nIt works once and expires in ${minutes} minutes. If you did not ask for it, you can ignore this email; your password has not changed.\n\nSheila May's Blossoms Flower & Gift Shop`,
    html: `<div style="font-family:Arial,sans-serif;color:#2b2428;max-width:440px">
<h2 style="color:#1f5f46;font-family:Georgia,serif">Sheila May's Blossoms</h2>
<p><a href="${link}" style="display:inline-block;background:#b3205f;color:#fff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:bold">Choose a new password</a></p>
<p>The link works once and expires in ${minutes} minutes. If you did not ask for it, you can ignore this email; your password has not changed.</p></div>`,
  })
}
