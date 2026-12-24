function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function wrapEditorialShell(opts: {
  eyebrow: string;
  heading: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrl?: string;
  footerNote: string;
}): string {
  const ctaBlock =
    opts.ctaLabel && opts.ctaUrl
      ? `<div style="margin:28px 0 24px;">
           <a href="${escapeHtml(opts.ctaUrl)}" style="display:inline-block;background-color:#C91670;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;line-height:1;padding:15px 28px;border-radius:999px;">
             ${escapeHtml(opts.ctaLabel)}
           </a>
         </div>`
      : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
</head>
<body style="margin:0;padding:0;background-color:#F7F3ED;color:#302823;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F7F3ED;padding:36px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#FFFFFF;border:1px solid #E5DDD2;border-radius:24px;overflow:hidden;">
          <tr>
            <td style="padding:28px 32px 16px;border-bottom:1px solid #F0EAE1;">
              <span style="font-size:18px;font-weight:700;letter-spacing:0.18em;color:#302823;">NEARLI</span>
              <span style="display:inline-block;margin-left:8px;width:7px;height:7px;border-radius:999px;background-color:#C91670;vertical-align:middle;"></span>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <p style="margin:0 0 10px;font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#C91670;">
                ${escapeHtml(opts.eyebrow)}
              </p>
              <h1 style="margin:0 0 16px;font-size:26px;line-height:1.2;font-weight:600;color:#302823;">
                ${escapeHtml(opts.heading)}
              </h1>
              <div style="font-size:15px;line-height:1.6;color:#5A4D44;">
                ${opts.bodyHtml}
              </div>
              ${ctaBlock}
              <p style="margin:24px 0 0;padding-top:18px;border-top:1px solid #F0EAE1;font-size:12px;line-height:1.5;color:#8A796D;">
                ${escapeHtml(opts.footerNote)}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildPartnerInviteEmail(
  inviterName: string,
  inviteUrl: string,
  mode: "couple" | "friends" = "couple"
) {
  const safeInviter = escapeHtml(inviterName.trim() || "Someone special");
  const modeLabel = mode === "friends" ? "Friends Mode" : "Couple Mode";
  const subject = "You've been invited to connect on NEARLI";
  const html = wrapEditorialShell({
    eyebrow: `Private Invitation · ${modeLabel}`,
    heading: `${inviterName.trim() || "Someone special"} opened a private room for the two of you.`,
    bodyHtml: `<p style="margin:0 0 12px;">${safeInviter} is waiting inside your private two-person space on NEARLI.</p>
               <p style="margin:0;">Join to play together, spin virtual dates, draw on a shared canvas, and keep moments close.</p>`,
    ctaLabel: "Join Your Private Room",
    ctaUrl: inviteUrl,
    footerNote: `If the button does not open automatically, copy this link into your browser: ${inviteUrl}`,
  });
  const text = `${inviterName.trim() || "Someone special"} invited you to connect on NEARLI (${modeLabel}).\n\nJoin Your Private Room:\n${inviteUrl}\n\nThis room is strictly limited to two people.`;
  return { subject, html, text };
}

export function buildVerificationEmail(name: string, verifyUrl: string) {
  const safeName = escapeHtml(name.trim() || "there");
  const subject = "Verify your NEARLI email";
  const html = wrapEditorialShell({
    eyebrow: "Account Verification",
    heading: "Confirm your email address.",
    bodyHtml: `<p style="margin:0 0 12px;">Hi ${safeName},</p>
               <p style="margin:0;">Welcome to NEARLI. Click below to verify your email address and protect your saved Memories. This link expires in 24 hours.</p>`,
    ctaLabel: "Verify Email",
    ctaUrl: verifyUrl,
    footerNote: `If you did not create a NEARLI account, you can safely ignore this message.`,
  });
  const text = `Hi ${name.trim() || "there"},\n\nVerify your NEARLI email (expires in 24 hours):\n${verifyUrl}`;
  return { subject, html, text };
}

export function buildWelcomeEmail(name: string) {
  const safeName = escapeHtml(name.trim() || "there");
  const subject = "Welcome to NEARLI — Two people. One little world.";
  const html = wrapEditorialShell({
    eyebrow: "Welcome to NEARLI",
    heading: "Your little world is ready.",
    bodyHtml: `<p style="margin:0 0 12px;">Hi ${safeName},</p>
               <p style="margin:0;">Your NEARLI account is ready. Open a private room anytime to play, connect, and keep what matters.</p>`,
    footerNote: "Distance fades. Moments stay.",
  });
  const text = `Hi ${name.trim() || "there"},\n\nWelcome to NEARLI — Two people. One little world.`;
  return { subject, html, text };
}

export function buildPasswordResetEmail(name: string, resetUrl: string) {
  const safeName = escapeHtml(name.trim() || "there");
  const subject = "Reset your NEARLI password";
  const html = wrapEditorialShell({
    eyebrow: "Password Reset",
    heading: "Reset your password.",
    bodyHtml: `<p style="margin:0 0 12px;">Hi ${safeName},</p>
               <p style="margin:0;">Use the button below to choose a new password. This link expires in 1 hour.</p>`,
    ctaLabel: "Reset Password",
    ctaUrl: resetUrl,
    footerNote: "If you did not request a password reset, you can safely ignore this email.",
  });
  const text = `Hi ${name.trim() || "there"},\n\nReset your NEARLI password (expires in 1 hour):\n${resetUrl}`;
  return { subject, html, text };
}

export function buildPasswordChangedEmail(name: string) {
  const safeName = escapeHtml(name.trim() || "there");
  const subject = "Your NEARLI password was changed";
  const html = wrapEditorialShell({
    eyebrow: "Security Notice",
    heading: "Your password was updated.",
    bodyHtml: `<p style="margin:0 0 12px;">Hi ${safeName},</p>
               <p style="margin:0;">Your NEARLI account password was changed. If this wasn't you, please reset your password immediately.</p>`,
    footerNote: "All other active sessions were signed out for your protection.",
  });
  const text = `Hi ${name.trim() || "there"},\n\nYour NEARLI password was updated. If this wasn't you, please reset your password immediately.`;
  return { subject, html, text };
}
