// Shared branded email layout (table-based + inline styles for Gmail/Outlook/Apple Mail).
const SITE = process.env.FRONTEND_URL || "https://speshway.com";
const C = { ink: "#010110", soft: "#45545e", teal: "#144a58", sky: "#cbe7f6", skySoft: "#eef7fc", line: "#e3e9ee", bg: "#f3f6f8" };
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

const esc = (v = "") =>
  String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nl2br = (v = "") => esc(v).replace(/\r?\n/g, "<br>");

/** Grey info box with label/value rows. rows: [[label, value], ...] */
const infoTable = (rows) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.skySoft};border-radius:12px;margin:8px 0 24px;">
    ${rows
      .filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== "")
      .map(([k, v], i, a) => `
      <tr><td style="padding:12px 18px;${i < a.length - 1 ? `border-bottom:1px solid ${C.line};` : ""}">
        <div style="font:500 12px ${FONT};color:${C.soft};text-transform:uppercase;letter-spacing:.06em;">${esc(k)}</div>
        <div style="font:600 15px/1.5 ${FONT};color:${C.ink};margin-top:2px;">${v}</div>
      </td></tr>`).join("")}
  </table>`;

/** Highlighted quote block (e.g. the reply message). */
const messageBlock = (text) => `
  <div style="background:#ffffff;border:1px solid ${C.line};border-radius:12px;padding:20px 22px;margin:8px 0 24px;font:400 16px/1.7 ${FONT};color:${C.ink};">${nl2br(text)}</div>`;

const button = (label, href) => `
  <table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;"><tr>
    <td style="border-radius:999px;background:${C.ink};">
      <a href="${esc(href)}" target="_blank" style="display:inline-block;padding:14px 28px;font:600 15px ${FONT};color:#ffffff;text-decoration:none;border-radius:999px;">${esc(label)}</a>
    </td></tr></table>`;

/**
 * layout({ preheader, title, intro, body, cta, note })
 * body is trusted HTML built with the helpers above; all user text must go through esc()/nl2br().
 */
const layout = ({ preheader = "", title, intro = "", body = "", cta, note = "" }) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:${C.bg};-webkit-text-size-adjust:100%;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg};padding:32px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">
        <!-- Brand -->
        <tr><td style="padding:0 8px 18px;">
          <a href="${SITE}" target="_blank" style="text-decoration:none;">
            <img src="${SITE}/logo.png" width="36" height="36" alt="" style="vertical-align:middle;border:0;">
            <span style="font:700 17px ${FONT};color:${C.ink};vertical-align:middle;margin-left:8px;letter-spacing:-.01em;">Speshway Solutions</span>
          </a>
        </td></tr>
        <!-- Card -->
        <tr><td style="background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 1px 3px rgba(1,1,16,.06);">
          <div style="height:6px;background:linear-gradient(90deg,${C.sky},#8fc2db,${C.teal});background-color:${C.teal};"></div>
          <div style="padding:36px 36px 12px;">
            <h1 style="margin:0 0 12px;font:700 24px/1.3 ${FONT};color:${C.ink};letter-spacing:-.02em;">${esc(title)}</h1>
            ${intro ? `<p style="margin:0 0 20px;font:400 16px/1.7 ${FONT};color:${C.soft};">${intro}</p>` : ""}
            ${body}
            ${cta ? button(cta.label, cta.href) : ""}
            ${note ? `<p style="margin:0 0 24px;font:400 14px/1.6 ${FONT};color:${C.soft};">${note}</p>` : ""}
          </div>
          <div style="padding:20px 36px;border-top:1px solid ${C.line};background:#fbfcfd;">
            <p style="margin:0;font:600 14px ${FONT};color:${C.ink};">Speshway Solutions Pvt Ltd</p>
            <p style="margin:4px 0 0;font:400 13px/1.6 ${FONT};color:${C.soft};">T-Hub, Raidurgam, Hyderabad 500032 · <a href="tel:+919100006020" style="color:${C.teal};text-decoration:none;">+91 91000 06020</a></p>
          </div>
        </td></tr>
        <!-- Footer -->
        <tr><td align="center" style="padding:20px 8px 0;font:400 12px/1.7 ${FONT};color:#8a96a0;">
          <a href="${SITE}" style="color:#8a96a0;">speshway.com</a> ·
          <a href="https://www.linkedin.com/company/speshway-solutions-pvt-ltd/" style="color:#8a96a0;">LinkedIn</a> ·
          <a href="https://www.instagram.com/speshwaysolutionsofficial/" style="color:#8a96a0;">Instagram</a><br>
          Speshway never asks candidates for any payment. <a href="${SITE}/fraud-notice" style="color:#8a96a0;">Verify an offer</a>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

module.exports = { layout, infoTable, messageBlock, button, esc, nl2br, SITE };
