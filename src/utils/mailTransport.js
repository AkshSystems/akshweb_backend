// Transport factory is dependency-injected for offline tests.
const RESEND_URL = "https://api.resend.com/emails";
const TIMEOUT_MS = 15_000;

export function mailConfigurationError(mail) {
  if (mail.provider !== "resend" && mail.provider !== "smtp") {
    return "Invalid MAIL_PROVIDER; choose resend or smtp.";
  }
  if (!mail.fromAddress) return "MAIL_FROM_ADDRESS is required.";
  if (mail.provider === "resend" && !mail.resendApiKey) {
    return "RESEND_API_KEY is missing. Configure the HTTPS email provider in Render.";
  }
  if (mail.provider === "smtp" && (!mail.host || !mail.user || !mail.pass ||
      mail.pass === "your_gmail_app_password_here")) {
    return "SMTP settings are incomplete. Set MAIL_HOST, MAIL_USER and MAIL_PASS.";
  }
  return null;
}

function resendError(status) {
  if (status === 401 || status === 403) return "Email API rejected the key or sender. Check the API key and verified domain.";
  if (status === 429) return "Email provider rate or quota limit reached. Try again later.";
  if (status >= 500) return "Email provider temporarily unavailable. Try again later.";
  return "Email API rejected the message. Check the sender and recipient settings.";
}

export function createMailer({ mail, createTransport, fetchImpl = fetch, logger = console }) {
  let transporter;
  const fail = (error, details = {}) => {
    // Never log credentials, message contents, recipient addresses, or raw provider bodies.
    logger.error("[mailer] Email failed:", { provider: mail.provider, ...details, error });
    return { success: false, error };
  };
  return async function sendMail({ to, subject, html, replyTo, idempotencyKey }) {
    const configurationError = mailConfigurationError(mail);
    if (configurationError) return fail(configurationError);

    const from = `${mail.fromName || "Aksh Systems"} <${mail.fromAddress}>`;
    const resolvedReplyTo = replyTo || mail.replyTo;
    try {
      if (mail.provider === "resend") {
        const headers = {
          Authorization: `Bearer ${mail.resendApiKey}`,
          "Content-Type": "application/json",
        };
        if (idempotencyKey) headers["Idempotency-Key"] = idempotencyKey;
        const response = await fetchImpl(RESEND_URL, {
          method: "POST",
          headers,
          redirect: "error",
          signal: AbortSignal.timeout(TIMEOUT_MS),
          body: JSON.stringify({
            from,
            to: [to],
            subject,
            html,
            ...(resolvedReplyTo ? { reply_to: resolvedReplyTo } : {}),
          }),
        });
        if (!response.ok) {
          // Consume response, but don't expose raw provider response or email data.
          await response.text().catch(() => {});
          return fail(resendError(response.status), { status: response.status });
        }
        const data = await response.json();
        if (typeof data.id !== "string" || !data.id) {
          return fail("Email API did not confirm message acceptance.");
        }
        logger.log("[mailer] Accepted by email API:", { provider: "resend", messageId: data.id });
        return { success: true, messageId: data.id };
      }

      // SMTP remains available for local/paid infrastructure.
      transporter ||= createTransport({
        host: mail.host,
        port: mail.port || 587,
        secure: mail.secure,
        auth: { user: mail.user, pass: mail.pass },
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 20_000,
      });
      const info = await transporter.sendMail({
        from, to, subject, html,
        ...(resolvedReplyTo ? { replyTo: resolvedReplyTo } : {}),
      });
      if (!info.messageId || (Array.isArray(info.accepted) && info.accepted.length === 0)) {
        return fail("SMTP server did not confirm message acceptance.");
      }
      logger.log("[mailer] Accepted by SMTP:", { provider: "smtp", messageId: info.messageId });
      return { success: true, messageId: info.messageId };
    } catch (error) {
      // A lost/timeout response may still have been accepted. Do not automatically retry.
      return fail(mail.provider === "resend"
        ? "Could not confirm email API delivery. Check provider logs before retrying."
        : "SMTP connection or delivery failed. For free Render services use MAIL_PROVIDER=resend.",
        { code: error.cause?.code || error.code || error.name });
    }
  };
}
