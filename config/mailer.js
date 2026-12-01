import nodemailer from "nodemailer";

// * Mailpit (or any SMTP relay) works without credentials, so only add auth
// * when SMTP_USER / SMTP_PASS are actually provided.
const auth =
  process.env.SMTP_USER && process.env.SMTP_PASS
    ? {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      }
    : undefined;

export const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 1025,
  secure: process.env.SMTP_SECURE === "true",
  ...(auth ? { auth } : {}),
});

export const sendEmail = async (toMail, subject, body) => {
  await transporter.sendMail({
    from: process.env.FROM_EMAIL,
    to: toMail,
    subject: subject,
    html: body,
  });
};
