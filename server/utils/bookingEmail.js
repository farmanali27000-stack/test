import { sendEmail } from './email.js';

// Makes text safe to put inside HTML, so something like <b> typed by a user is shown, not run
const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// The stored date is midnight UTC, so format it as UTC to keep the same calendar day
const formatBookingDate = (booking) =>
  booking.appointmentDate.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

const referenceOf = (booking) => String(booking._id).slice(-8).toUpperCase();

// The rows of an email as an HTML table (every value is escaped)
const rowsToHtml = (rows) => `
      <table style="border-collapse: collapse; width: 100%;">
        ${rows
          .map(
            ([label, value]) =>
              `<tr>
                 <td style="padding: 6px 10px; border-bottom: 1px solid #eee;"><strong>${escapeHtml(label)}</strong></td>
                 <td style="padding: 6px 10px; border-bottom: 1px solid #eee;">${escapeHtml(value)}</td>
               </tr>`
          )
          .join('')}
      </table>`;

// Builds the subject, plain text and HTML of the confirmation email
const buildBookingConfirmation = (user, booking) => {
  const date = formatBookingDate(booking);
  const reference = referenceOf(booking);

  const rows = [
    ['Reference', reference],
    ['Design', booking.design.title],
    ['Henna type', booking.hennaType],
    ['Date', date],
    ['Time (Bahrain)', booking.timeSlot],
    ['Estimated price', `${booking.estimatedPrice} BHD`],
  ];
  if (booking.occasionDetails) rows.push(['Occasion', booking.occasionDetails]);
  if (booking.specialNotes) rows.push(['Notes', booking.specialNotes]);

  const intro =
    'Thank you for booking with NaqshHub. We have received your request, and the artist will confirm it soon.';
  const footer =
    'The price is an estimate and may be adjusted by the artist after confirming the design.';

  const text = [
    `Hello ${user.name},`,
    '',
    intro,
    '',
    ...rows.map(([label, value]) => `${label}: ${value}`),
    '',
    footer,
  ].join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: auto;">
      <h2>Booking received</h2>
      <p>Hello ${escapeHtml(user.name)},</p>
      <p>${intro}</p>${rowsToHtml(rows)}
      <p style="color: #666; font-size: 13px;">${footer}</p>
    </div>`;

  return { subject: 'Your NaqshHub booking request has been received', text, html };
};

// Builds the email the artist gets for a new booking
const buildAdminNotice = (user, booking) => {
  const reference = referenceOf(booking);

  const rows = [
    ['Reference', reference],
    ['Client', user.name],
    ['Client email', user.email],
    ['Design', booking.design.title],
    ['Henna type', booking.hennaType],
    ['Date', formatBookingDate(booking)],
    ['Time (Bahrain)', booking.timeSlot],
    ['Estimated price', `${booking.estimatedPrice} BHD`],
  ];
  if (booking.occasionDetails) rows.push(['Occasion', booking.occasionDetails]);
  if (booking.specialNotes) rows.push(['Notes', booking.specialNotes]);

  const intro = 'A new booking request is waiting for your confirmation.';
  const link = process.env.CLIENT_URL ? `${process.env.CLIENT_URL}/admin/bookings` : '';

  const text = [
    intro,
    '',
    ...rows.map(([label, value]) => `${label}: ${value}`),
    ...(link ? ['', `Open the admin panel: ${link}`] : []),
  ].join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: auto;">
      <h2>New booking</h2>
      <p>${intro}</p>${rowsToHtml(rows)}
      ${link ? `<p><a href="${escapeHtml(link)}">Open the admin panel</a></p>` : ''}
    </div>`;

  return { subject: `New booking ${reference}: ${booking.design.title}`, text, html };
};

// Sends the confirmation. It never throws: a failed email must not break a saved booking
export const sendBookingConfirmation = async (user, booking) => {
  try {
    const { subject, text, html } = buildBookingConfirmation(user, booking);
    await sendEmail({ to: user.email, subject, text, html });
  } catch (err) {
    console.error('Confirmation email failed:', err.message);
  }
};

// Tells the artist about a new booking. It never throws, and does nothing if ADMIN_EMAIL is not set
export const sendAdminBookingNotice = async (user, booking) => {
  const to = process.env.ADMIN_EMAIL;
  if (!to) {
    console.log('ADMIN_EMAIL is not set: the artist was not emailed about the new booking');
    return;
  }

  try {
    const { subject, text, html } = buildAdminNotice(user, booking);
    await sendEmail({ to, subject, text, html });
  } catch (err) {
    console.error('Admin notification email failed:', err.message);
  }
};