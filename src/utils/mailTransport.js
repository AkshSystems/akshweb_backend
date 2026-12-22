// Nodemailer SMTP transport, dependency-injected for offline testing.
export function mailConfigurationError(mail) {
  if (!mail.fromAddress) return "MAIL_FROM_ADDRESS is required.";
  if (!mail.host || !mail.user || !mail.pass ||
      mail.pass === "your_gmail_app_password_here") {
    return "SMTP settings are incomplete. Set MAIL_HOST, MAIL_USER and MAIL_PASS.";
  }
  if (!Number.isInteger(mail.port) || mail.port <= 0 || mail.port > 65535) {
    return "MAIL_PORT must be a valid SMTP port.";
  }
  if ((mail.port === 465 && !mail.secure) || (mail.port === 587 && mail.secure)) {
    return "SMTP TLS settings do not match the port: 465 requires secure=true, 587 requires secure=false.";
  }
  return null;
}

export function createMailer({ mail, createTransport, logger = console }) {
  let transporter;
  const fail = (error, details = {}) => {
    // Never log credentials, message contents, recipient addresses, or raw server replies.
    logger.error("[mailer] Email failed:", { provider: "smtp", ...details, error });
    return { success: false, error };
  };

  return async function sendMail({ to, subject, html, replyTo }) {
    const problem = mailConfigurationError(mail);
    if (problem) return fail(problem);
    try {
      transporter ||= createTransport({
        host: mail.host,
        port: mail.port,
        secure: mail.secure,
        requireTLS: !mail.secure,
        auth: { user: mail.user, pass: mail.pass },
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 20_000,
      });
      const resolvedReplyTo = replyTo || mail.replyTo;
      const info = await transporter.sendMail({
        from: { name: mail.fromName || "Aksh Systems", address: mail.fromAddress },
        to, subject, html,
        ...(resolvedReplyTo ? { replyTo: resolvedReplyTo } : {}),
      });
      if (!info.messageId || (Array.isArray(info.accepted) && info.accepted.length === 0)) {
        return fail("SMTP server did not confirm message acceptance.");
      }
      logger.log("[mailer] Accepted by SMTP:", { messageId: info.messageId });
      return { success: true, messageId: info.messageId };
    } catch (error) {
      const code = error.cause?.code || error.code || error.name;
      const message = code === "EAUTH"
        ? "SMTP authentication failed. Check the mailbox credentials and SMTP access."
        : "SMTP connection or delivery failed. Check hosting egress, mail server, port and TLS. Verify provider logs before retrying.";
      return fail(message, { code });
    }
  };
}
