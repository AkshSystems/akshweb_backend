// Select the configured transport once per server process.
import nodemailer from "nodemailer";
import { config } from "../config.js";
import { createMailer, mailConfigurationError } from "./mailTransport.js";

const configurationError = mailConfigurationError(config.mail);
if (configurationError) {
  console.warn("[mailer] Email not configured:", configurationError);
} else {
  console.log("[mailer] Configured transport:", config.mail.provider);
}

export const sendMail = createMailer({
  mail: config.mail,
  createTransport: (options) => nodemailer.createTransport(options),
});
