import test from "node:test";
import assert from "node:assert/strict";
import { createMailer, mailConfigurationError } from "../src/utils/mailTransport.js";
import { readMailConfig } from "../src/config.js";

const mail = { provider: "smtp", host: "smtp.example.com", user: "mailbox@example.com",
  pass: "mock-secret", fromName: "Example", fromAddress: "mailbox@example.com",
  replyTo: "contact@example.com", port: 465, secure: true };
const input = { to: "visitor@example.com", subject: "Thanks", html: "<p>Hello</p>" };
const logger = { log() {}, error() {} };

test("always selects SMTP even if obsolete variables remain", () => {
  const settings = readMailConfig({ MAIL_PROVIDER: "resend", RESEND_API_KEY: "mock", RENDER: "true" });
  assert.equal(settings.provider, "smtp");
  assert.equal("resendApiKey" in settings, false);
  assert.equal(readMailConfig({ MAIL_PORT: "465" }).secure, true);
  assert.equal(readMailConfig({ MAIL_PORT: "587" }).secure, false);
});

test("implicit TLS settings, sender and reply mailbox; reuse transporter", async () => {
  let transportCalls = 0;
  let sendCalls = 0;
  const send = createMailer({ mail, logger,
    createTransport: options => {
      transportCalls++;
      assert.equal(options.host, mail.host);
      assert.equal(options.port, 465);
      assert.equal(options.secure, true);
      assert.equal(options.requireTLS, false);
      assert.equal(options.auth.user, mail.user);
      assert.ok(options.connectionTimeout > 0);
      return { sendMail: async message => {
        sendCalls++;
        assert.deepEqual(message.from, { name: "Example", address: mail.fromAddress });
        assert.equal(message.replyTo, mail.replyTo);
        assert.equal(message.to, input.to);
        return { accepted: [input.to], messageId: "abc" };
      }};
    } });
  assert.deepEqual(await send(input), { success: true, messageId: "abc" });
  assert.equal((await send(input)).success, true);
  assert.equal(transportCalls, 1);
  assert.equal(sendCalls, 2);
});

test("port 587 requires STARTTLS", async () => {
  const send = createMailer({ mail: { ...mail, port: 587, secure: false }, logger,
    createTransport: options => {
      assert.equal(options.secure, false);
      assert.equal(options.requireTLS, true);
      return { sendMail: async () => ({ accepted: [input.to], messageId: "abc" }) };
    } });
  assert.equal((await send(input)).success, true);
});

test("incomplete or invalid settings fail before creating transport", async () => {
  for (const settings of [{ ...mail, pass: "" }, { ...mail, port: NaN },
    { ...mail, port: 465, secure: false }, { ...mail, port: 587, secure: true }]) {
    const send = createMailer({ mail: settings, logger,
      createTransport: () => assert.fail("SMTP should not connect") });
    assert.equal((await send(input)).success, false);
    assert.ok(mailConfigurationError(settings));
  }
});

test("provider rejection or missing message ID is not successful", async () => {
  for (const result of [{ accepted: [], messageId: "abc" }, { accepted: [input.to] }]) {
    const send = createMailer({ mail, logger,
      createTransport: () => ({ sendMail: async () => result }) });
    assert.equal((await send(input)).success, false);
  }
});

test("connection errors are not retried; sensitive errors are not exposed", async () => {
  let attempts = 0;
  const send = createMailer({ mail, logger,
    createTransport: () => ({ sendMail: async () => {
      attempts++;
      throw Object.assign(new Error("private email and response"), { code: "ETIMEDOUT" });
    } }) });
  const result = await send(input);
  assert.equal(result.success, false);
  assert.match(result.error, /SMTP connection/);
  assert.doesNotMatch(result.error, /private/);
  assert.equal(attempts, 1);
});

test("auth failures have specific safe error message", async () => {
  const send = createMailer({ mail, logger,
    createTransport: () => ({ sendMail: async () => {
      throw Object.assign(new Error("secret response"), { code: "EAUTH" });
    } }) });
  const result = await send(input);
  assert.equal(result.success, false);
  assert.match(result.error, /authentication failed/);
  assert.doesNotMatch(result.error, /secret response/);
});

