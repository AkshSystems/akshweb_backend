import test from "node:test";
import assert from "node:assert/strict";
import { createMailer, mailConfigurationError } from "../src/utils/mailTransport.js";
import { readMailConfig } from "../src/config.js";

const mail = { provider: "resend", resendApiKey: "mock-key", fromName: "Example",
  fromAddress: "website@notify.example.com", replyTo: "contact@example.com" };
const input = { to: "visitor@example.com", subject: "Thanks", html: "<p>Hello</p>",
  idempotencyKey: "contacts/test/auto-reply" };
const logger = { log() {}, error() {} };
const shouldNotUseSmtp = () => { assert.fail("SMTP should not be used"); };

test("Render defaults to HTTPS, SMTP is explicit", () => {
  assert.equal(readMailConfig({ RENDER: "true" }).provider, "resend");
  assert.equal(readMailConfig({ RENDER: "true", MAIL_PROVIDER: "smtp" }).provider, "smtp");
  assert.equal(readMailConfig({ RESEND_API_KEY: "key" }).provider, "resend");
  assert.equal(readMailConfig({}).provider, "smtp");
  assert.equal(readMailConfig({ MAIL_PORT: "465" }).secure, true);
  assert.equal(readMailConfig({ MAIL_PORT: "465", MAIL_SECURE: "false" }).secure, false);
});

test("verified sender and business reply address use correct HTTPS payload", async () => {
  let calls = 0;
  const send = createMailer({ mail, logger, createTransport: shouldNotUseSmtp,
    fetchImpl: async (url, options) => {
      calls++;
      assert.equal(url, "https://api.resend.com/emails");
      assert.equal(options.method, "POST");
      assert.equal(options.redirect, "error");
      assert.equal(options.headers.Authorization, "Bearer mock-key");
      assert.equal(options.headers["Idempotency-Key"], input.idempotencyKey);
      assert.ok(options.signal instanceof AbortSignal);
      assert.deepEqual(JSON.parse(options.body), {
        from: "Example <website@notify.example.com>", to: [input.to],
        subject: input.subject, html: input.html, reply_to: "contact@example.com"
      });
      return new Response(JSON.stringify({ id: "provider-id" }), { status: 200 });
    } });
  assert.deepEqual(await send(input), { success: true, messageId: "provider-id" });
  assert.equal(calls, 1);
});

test("missing key fails clearly without SMTP or HTTP", async () => {
  const settings = { ...mail, resendApiKey: "" };
  assert.match(mailConfigurationError(settings), /RESEND_API_KEY/);
  const send = createMailer({ mail: settings, logger, createTransport: shouldNotUseSmtp,
    fetchImpl: async () => assert.fail("HTTP should not be used") });
  assert.deepEqual(await send(input), { success: false, error: mailConfigurationError(settings) });
});

test("authentication, rate and server errors are handled without leaking provider body", async () => {
  for (const [status, pattern] of [[403, /key or sender/], [429, /quota/], [503, /unavailable/]]) {
    const send = createMailer({ mail, logger, createTransport: shouldNotUseSmtp,
      fetchImpl: async () => new Response("sensitive message body", { status }) });
    const result = await send(input);
    assert.equal(result.success, false);
    assert.match(result.error, pattern);
    assert.doesNotMatch(result.error, /sensitive/);
  }
});

test("network failure is not retried automatically or sent via SMTP", async () => {
  let calls = 0;
  const send = createMailer({ mail, logger, createTransport: shouldNotUseSmtp,
    fetchImpl: async () => { calls++; throw new TypeError("fetch failed"); } });
  const result = await send(input);
  assert.equal(result.success, false);
  assert.match(result.error, /Could not confirm/);
  assert.equal(calls, 1);
});

test("successful HTTP without an acceptance ID is rejected", async () => {
  const send = createMailer({ mail, logger, createTransport: shouldNotUseSmtp,
    fetchImpl: async () => new Response("{}", { status: 200 }) });
  assert.equal((await send(input)).success, false);
});

test("SMTP remains available when deliberately selected", async () => {
  let calls = 0;
  const smtp = { ...mail, provider: "smtp", host: "smtp.example.com", user: "user", pass: "mock-secret", port: 465, secure: true };
  const send = createMailer({ mail: smtp, logger,
    fetchImpl: async () => assert.fail("HTTP should not be used"),
    createTransport: (options) => {
      calls++;
      assert.equal(options.port, 465);
      assert.equal(options.secure, true);
      return { sendMail: async (message) => {
        assert.equal(message.replyTo, "contact@example.com");
        return { accepted: [input.to], messageId: "smtp-id" };
      }};
    } });
  assert.equal((await send(input)).success, true);
  assert.equal((await send(input)).success, true);
  assert.equal(calls, 1);
});
