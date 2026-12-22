# AKSH Systems Website Backend

Express.js API backed by Supabase. Mail is sent using Nodemailer exclusively over authenticated SMTP/TLS.

## SMTP settings

Use the authenticated SMTP submission settings of your mail provider. GoDaddy Professional Email powered by Titan documents smtpout.secureserver.net with SSL/TLS on port 465.

| Variable | Example |
| --- | --- |
| MAIL_HOST | smtpout.secureserver.net |
| MAIL_PORT | 465 |
| MAIL_SECURE | true |
| MAIL_USER | mailbox@example.com |
| MAIL_PASS | Private mailbox password (secret) |
| MAIL_FROM_NAME | Aksh Systems |
| MAIL_FROM_ADDRESS | mailbox@example.com |
| MAIL_REPLY_TO | mailbox@example.com |

Port 587 uses MAIL_SECURE=false with mandatory STARTTLS. Existing business email DNS and MX records do not need to change. Keep secrets in the backend hosting dashboard only. Remove obsolete transactional email API credentials if present. No email API key is needed.

## Hosting and verification

This backend uses a persistent Express server. Start it with `npm start`; the server binds to the provided `PORT`. Free Render services block outbound SMTP on ports 465 and 587. Running the SMTP-only backend on a free Render instance will not enable mail delivery. Use a paid Render instance or migrate to a host that permits outbound authenticated SMTP.

Keep the existing Supabase configuration, JWT secret and CORS settings unchanged. Enquiries are saved before sending their acknowledgement; a mail failure does not lose the enquiry or delay the response.

1. Verify `GET /api/health` and `GET /api/ready`; email configured is not proof of SMTP connectivity or delivery.
2. Submit a labelled test contact enquiry to an email account you control. Verify both the stored Supabase record and actual email receipt.
3. Verify admin email replies.
4. If moving to a new backend host, do not stop the old service until the replacement has been verified. Set the frontend's VITE_API_URL to its new base URL and rebuild.

### Tests

`node --test tests/mailTransport.test.js tests/config.test.js`

These unit tests use mock SMTP transports and do not send real email.
