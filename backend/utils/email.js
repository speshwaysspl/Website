const nodemailer = require("nodemailer");

// SMTP settings (new names first, legacy names as fallback).
const env = (...keys) => keys.map((k) => process.env[k]).find((v) => v && String(v).trim());

let transporter;
const getTransporter = () => {
  if (transporter) return transporter;
  const port = Number(env("SMTP_PORT") || 465);
  const secure = env("SMTP_SECURE") ? String(env("SMTP_SECURE")).toLowerCase() === "true" : port === 465;
  transporter = nodemailer.createTransport({
    host: env("SMTP_HOST"),
    port,
    secure,
    auth: {
      user: env("SMTP_USER", "SMTP_EMAIL"),
      pass: env("SMTP_PASS", "SMTP_PASSWORD"),
    },
  });
  return transporter;
};

const sendEmail = async (options) => {
  const fromEmail = env("MAIL_FROM_EMAIL", "FROM_EMAIL", "SMTP_USER", "SMTP_EMAIL");
  const fromName = (env("MAIL_FROM_NAME") || "Speshway Solutions").replace(/^"|"$/g, "");
  await getTransporter().sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    replyTo: options.replyTo || env("MAIL_REPLY_TO") || fromEmail,
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text,
    attachments: options.attachments,
  });
};

module.exports = sendEmail;
module.exports.getTransporter = getTransporter;
