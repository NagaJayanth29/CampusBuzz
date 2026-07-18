import { APP_NAME } from "@/lib/constants";

type SendEmailInput = {
  to: string;
  subject: string;
  html: string;
};

/**
 * Sends email via Resend when RESEND_API_KEY is configured.
 * Registration still succeeds if email is not configured / fails.
 */
export async function sendEmail(
  input: SendEmailInput
): Promise<{ sent: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from =
    process.env.EMAIL_FROM || "CampusBuzz <onboarding@resend.dev>";

  if (!apiKey) {
    console.info(
      `[email] Skipped (no RESEND_API_KEY): ${input.subject} → ${input.to}`
    );
    return { sent: false, error: "Email not configured" };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: input.subject,
        html: input.html,
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      console.error("[email] Resend error:", body);
      return { sent: false, error: body };
    }

    return { sent: true };
  } catch (error) {
    console.error("[email] Failed:", error);
    return {
      sent: false,
      error: error instanceof Error ? error.message : "Send failed",
    };
  }
}

export async function sendRegistrationConfirmationEmail(input: {
  to: string;
  fullName: string;
  eventTitle: string;
  venue: string;
  startsAt: string;
  priceLabel: string;
  qrCode: string;
  myEventsUrl: string;
}) {
  const subject = `${APP_NAME}: You're registered for ${input.eventTitle}`;
  const html = `
    <div style="font-family:Segoe UI,Arial,sans-serif;max-width:560px;margin:0 auto;color:#0f172a">
      <h1 style="font-size:22px;margin:0 0 12px">Registration confirmed</h1>
      <p style="margin:0 0 16px;color:#475569">Hi ${input.fullName},</p>
      <p style="margin:0 0 16px;color:#475569">
        You’re registered for <strong>${input.eventTitle}</strong> on ${APP_NAME}.
      </p>
      <table style="width:100%;border-collapse:collapse;margin:0 0 20px;font-size:14px">
        <tr><td style="padding:8px 0;color:#64748b">Venue</td><td style="padding:8px 0;text-align:right">${input.venue}</td></tr>
        <tr><td style="padding:8px 0;color:#64748b">Starts</td><td style="padding:8px 0;text-align:right">${input.startsAt}</td></tr>
        <tr><td style="padding:8px 0;color:#64748b">Fee</td><td style="padding:8px 0;text-align:right">${input.priceLabel}</td></tr>
        <tr><td style="padding:8px 0;color:#64748b">QR code</td><td style="padding:8px 0;text-align:right;font-family:monospace">${input.qrCode}</td></tr>
      </table>
      <p style="margin:0 0 20px">
        <a href="${input.myEventsUrl}" style="display:inline-block;background:#4f46e5;color:#fff;text-decoration:none;padding:10px 16px;border-radius:8px;font-weight:600">
          View My Events
        </a>
      </p>
      <p style="margin:0;font-size:12px;color:#94a3b8">Bring your QR code for check-in.</p>
    </div>
  `;

  return sendEmail({ to: input.to, subject, html });
}
