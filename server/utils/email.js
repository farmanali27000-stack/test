import nodemailer from 'nodemailer';

// The connection to the mail server is created once and reused
let transporterPromise;

const createTransporter = async () => {
  // Real mail server: used when MAIL_HOST is set in .env
  if (process.env.MAIL_HOST) {
    const port = Number(process.env.MAIL_PORT) || 587;
    return nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port,
      secure: port === 465, // port 465 uses SSL straight away, 587 upgrades to it
      auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS },
    });
  }

  // No settings: make a temporary Ethereal test mailbox (free, nothing is really delivered)
  const account = await nodemailer.createTestAccount();
  console.log(`No MAIL_HOST set: using a temporary Ethereal test mailbox (${account.user})`);
  return nodemailer.createTransport({
    host: account.smtp.host,
    port: account.smtp.port,
    secure: account.smtp.secure,
    auth: { user: account.user, pass: account.pass },
  });
};

const getTransporter = () => {
  if (!transporterPromise) {
    // If creating it fails, forget it so the next email tries again
    transporterPromise = createTransporter().catch((err) => {
      transporterPromise = undefined;
      throw err;
    });
  }
  return transporterPromise;
};

// Sends one email. Throws if sending fails, so the caller decides what to do about it
export const sendEmail = async ({ to, subject, text, html }) => {
  const transporter = await getTransporter();

  const info = await transporter.sendMail({
    from: process.env.MAIL_FROM || '"NaqshHub" <no-reply@naqshhub.test>',
    to,
    subject,
    text,
    html,
  });

  // Only Ethereal gives a preview link; a real mail server gives none
  const previewUrl = nodemailer.getTestMessageUrl(info);
  if (previewUrl) console.log(`Email preview: ${previewUrl}`);

  return info;
};
