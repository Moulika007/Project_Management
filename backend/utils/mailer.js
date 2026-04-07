// Email is disabled — credentials are shown in-app via notifications only
console.log('📧 Email disabled — using in-app notifications only');

// ── Shared HTML wrapper ───────────────────────────────────────────────────
const emailWrapper = (body) => `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#f4f6fb;font-family:'Segoe UI',Arial,sans-serif;">
  <div style="max-width:600px;margin:30px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:32px;text-align:center;">
      <div style="font-size:26px;font-weight:800;color:#fff;letter-spacing:-0.5px;">✦ Taskora</div>
      <div style="font-size:13px;color:rgba(255,255,255,0.8);margin-top:4px;">Project Management Platform</div>
    </div>
    <div style="padding:32px;">${body}</div>
    <div style="background:#f8fafc;padding:18px 32px;text-align:center;border-top:1px solid #e2e8f0;">
      <p style="margin:0;color:#94a3b8;font-size:11px;">This is an automated message from Taskora. Do not reply.</p>
    </div>
  </div>
</body>
</html>`;

// Credentials are delivered via in-app notifications — no email needed
const sendCredentialsEmail = async () => ({ success: true, skipped: true });
const sendProjectAssignmentEmail = async () => ({ success: true, skipped: true });

module.exports = { sendCredentialsEmail, sendProjectAssignmentEmail };
