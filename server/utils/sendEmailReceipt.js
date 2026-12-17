import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ASSETS_DIR = path.resolve(__dirname, '..', '..', 'client', 'public', 'assets');

const PURIFIER_IMAGE_MAP = {
  compact: 'purifier-compact.png',
  'pro iot': 'purifier-elite.png',
  'pro-iot': 'purifier-elite.png',
  'elite hot & cold': 'purifier-pro-iot.png',
  'elite-hot-cold': 'purifier-pro-iot.png',
};

function resolvePurifierAssetPath(purifierModel) {
  const key = String(purifierModel || '').toLowerCase().trim();
  const mappedFile = PURIFIER_IMAGE_MAP[key];

  if (mappedFile) {
    const candidate = path.join(ASSETS_DIR, mappedFile);
    if (fs.existsSync(candidate)) {
      return { filePath: candidate, filename: mappedFile };
    }
  }

  // Fallback for multi-brand / custom models so email still renders cleanly
  const fallback = path.join(ASSETS_DIR, 'purifier-compact.png');
  if (fs.existsSync(fallback)) {
    return { filePath: fallback, filename: 'purifier-compact.png' };
  }

  return null;
}

function formatInrAmount(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function createEmailTransporter() {
  const emailUser = String(process.env.EMAIL_USER || '').trim();
  const emailPass = String(process.env.EMAIL_PASS || '').trim();

  if (!emailUser || !emailPass) {
    return null;
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: emailUser,
      pass: emailPass,
    },
    connectionTimeout: 4000,
    greetingTimeout: 4000,
    socketTimeout: 6000,
  });

  return { transporter, emailUser };
}

async function dispatchMailWithTimeout(transporter, mailOptions) {
  await Promise.race([
    transporter.sendMail(mailOptions),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('SMTP timeout after 8000ms')), 8000)
    ),
  ]);
}

export function buildAssignedTeamHtml(booking) {
  if (!booking?.assignedTeamName) {
    return '';
  }

  const workers = Array.isArray(booking.assignedTeamWorkers)
    ? booking.assignedTeamWorkers.filter((w) => w && w.name)
    : [];

  const workersRowsHtml = workers.length
    ? `
      <div style="margin-top:12px;border-top:1px solid #DBEAFE;padding-top:10px;">
        <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.6px;color:#0077B6;font-weight:700;margin-bottom:6px;">
          Assigned Team Workers / Technicians (${workers.length})
        </div>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="4" style="font-size:12px;color:#1E293B;">
          ${workers
            .map(
              (worker, idx) => `
              <tr>
                <td style="padding:3px 0;color:#0B192C;font-weight:600;">
                  ${idx + 1}. ${escapeHtml(worker.name)}
                  <span style="font-weight:400;color:#64748B;"> (${escapeHtml(worker.role || 'Technician')})</span>
                </td>
                <td align="right" style="padding:3px 0;color:#0077B6;font-weight:600;">
                  ${worker.phone ? escapeHtml(worker.phone) : 'On-site support'}
                </td>
              </tr>`
            )
            .join('')}
        </table>
      </div>`
    : `<div style="margin-top:10px;font-size:12px;color:#475569;">
         Field technicians from ${escapeHtml(booking.assignedTeamName)} will contact you prior to arrival.
       </div>`;

  return `<!-- Assigned Service Team -->
            <tr>
              <td style="padding:4px 28px 24px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="14" style="border:1px solid #BFDBFE;border-radius:12px;background:#F4F9FD;">
                  <tr>
                    <td>
                      <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.8px;color:#0077B6;font-weight:700;margin-bottom:6px;">
                        Assigned Service Team
                      </div>
                      <div style="font-size:15px;font-weight:700;color:#0B192C;">
                        ${escapeHtml(booking.assignedTeamName)}
                      </div>
                      <div style="font-size:13px;color:#334155;margin-top:4px;">
                        Team Leader: <strong style="color:#0B192C;">${escapeHtml(booking.assignedTeamLead || 'Team Lead')}</strong> &middot;
                        Leader Phone: <strong style="color:#0B192C;">${escapeHtml(booking.assignedTeamPhone || '1800-419-7873')}</strong>
                      </div>
                      ${workersRowsHtml}
                      <p style="margin:10px 0 0;font-size:12px;line-height:1.5;color:#475569;">
                        Our team will handle your purifier fitting and scheduled yearly AMS maintenance visits according to your plan.
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>`;
}

/**
 * Builds and sends an AquaCore-branded HTML payment & booking receipt via Gmail/Nodemailer,
 * with the selected purifier product image attached inline via CID.
 */
export async function sendEmailReceipt(booking) {
  const mailer = createEmailTransporter();
  if (!mailer) {
    console.log('[email] EMAIL_USER or EMAIL_PASS missing — skipping email receipt.');
    return { sent: false };
  }

  if (!booking?.email) {
    console.log('[email] No recipient email provided — skipping email receipt.');
    return { sent: false };
  }

  try {
    const { transporter, emailUser } = mailer;

    const asset = resolvePurifierAssetPath(booking.purifierModel);
    const hasInlineImage = Boolean(asset);
    const amountFormatted = formatInrAmount(booking.amountPaid);
    const visitDateLabel = booking.preferredDate
      ? new Date(booking.preferredDate).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : 'Next available slot';
    const txnTimestamp = new Date(booking.createdAt || Date.now()).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    const planLabel = booking.amsPlan || booking.planName || 'Standard Service';
    const rawPayStatus = String(booking.paymentStatus || 'Pending');
    const paymentBadge = rawPayStatus.toUpperCase();
    const isPaid = rawPayStatus === 'Paid';
    const badgeColor = isPaid ? '#0077B6' : '#B45309';
    const amountLabel =
      Number(booking.amountPaid || 0) > 0 ? amountFormatted : '₹0 (Pay on Visit)';

    const html = `
      <!doctype html>
      <html>
        <body style="margin:0;padding:24px;background-color:#F4F9FD;font-family:Arial,Helvetica,sans-serif;color:#1E293B;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #DCE8F3;">
            <!-- Deep Navy Brand Header -->
            <tr>
              <td style="background:#0B192C;padding:24px 28px;color:#FFFFFF;">
                <div style="font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#38BDF8;font-weight:700;">
                  AquaCore Water Technologies
                </div>
                <h1 style="margin:6px 0 0;font-size:22px;line-height:1.3;color:#FFFFFF;">
                  Payment &amp; Service Receipt
                </h1>
              </td>
            </tr>

            <!-- Ticket Banner -->
            <tr>
              <td style="padding:20px 28px;background:#E6F3FA;border-bottom:1px solid #DCE8F3;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                  <tr>
                    <td>
                      <div style="font-size:11px;text-transform:uppercase;color:#475569;font-weight:700;">Ticket ID</div>
                      <div style="font-size:22px;font-weight:800;color:#0077B6;margin-top:2px;">${escapeHtml(booking.ticketId)}</div>
                    </td>
                    <td align="right">
                      <span style="display:inline-block;padding:6px 14px;border-radius:999px;background:${badgeColor};color:#FFFFFF;font-size:12px;font-weight:700;">
                        ${escapeHtml(paymentBadge)} · ${escapeHtml(amountLabel)}
                      </span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Purifier Visual + Service Summary -->
            <tr>
              <td style="padding:24px 28px 16px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #DCE8F3;border-radius:12px;background:#F8FBFE;">
                  <tr>
                    ${
                      hasInlineImage
                        ? `<td width="130" style="padding:14px;vertical-align:middle;">
                             <img src="cid:purifier-product-image" alt="${escapeHtml(booking.purifierModel)}" width="110" style="display:block;border-radius:8px;width:110px;height:auto;object-fit:cover;" />
                           </td>`
                        : ''
                    }
                    <td style="padding:16px;vertical-align:middle;">
                      <div style="font-size:11px;text-transform:uppercase;color:#0077B6;font-weight:700;">Service &amp; Product Details</div>
                      <div style="font-size:17px;font-weight:700;color:#0B192C;margin-top:4px;">${escapeHtml(booking.purifierModel)}</div>
                      <div style="font-size:13px;color:#475569;margin-top:4px;">
                        Service: <strong style="color:#0B192C;">${escapeHtml(booking.serviceType)}</strong><br/>
                        AMS Plan: <strong style="color:#0B192C;">${escapeHtml(planLabel)}</strong>
                      </div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Transaction Details -->
            <tr>
              <td style="padding:8px 28px 16px;">
                <h2 style="margin:0 0 10px;font-size:14px;text-transform:uppercase;letter-spacing:0.8px;color:#0077B6;">
                  Transaction Details
                </h2>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="font-size:13px;border-top:1px solid #E2E8F0;">
                  <tr><td style="color:#64748B;">Payment Status</td><td align="right" style="font-weight:700;color:#0B192C;">${escapeHtml(paymentBadge)}</td></tr>
                  <tr><td style="color:#64748B;">Amount Paid</td><td align="right" style="font-weight:700;color:#0B192C;">${escapeHtml(amountLabel)}</td></tr>
                  <tr><td style="color:#64748B;">Payment ID</td><td align="right" style="font-weight:600;color:#0B192C;">${escapeHtml(booking.razorpayPaymentId || 'N/A')}</td></tr>
                  <tr><td style="color:#64748B;">Order ID</td><td align="right" style="font-weight:600;color:#0B192C;">${escapeHtml(booking.razorpayOrderId || 'N/A')}</td></tr>
                  <tr><td style="color:#64748B;">Date &amp; Time</td><td align="right" style="font-weight:600;color:#0B192C;">${escapeHtml(txnTimestamp)}</td></tr>
                </table>
              </td>
            </tr>

            <!-- Booking Details -->
            <tr>
              <td style="padding:8px 28px 16px;">
                <h2 style="margin:0 0 10px;font-size:14px;text-transform:uppercase;letter-spacing:0.8px;color:#0077B6;">
                  Booking Details
                </h2>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="font-size:13px;border-top:1px solid #E2E8F0;">
                  <tr><td style="color:#64748B;">Customer Name</td><td align="right" style="font-weight:600;color:#0B192C;">${escapeHtml(booking.customerName)}</td></tr>
                  <tr><td style="color:#64748B;">Phone</td><td align="right" style="font-weight:600;color:#0B192C;">${escapeHtml(booking.phone)}</td></tr>
                  <tr><td style="color:#64748B;">Email</td><td align="right" style="font-weight:600;color:#0B192C;">${escapeHtml(booking.email)}</td></tr>
                  <tr><td style="color:#64748B;">City / Pincode</td><td align="right" style="font-weight:600;color:#0B192C;">${escapeHtml(booking.cityPincode)}</td></tr>
                  <tr><td style="color:#64748B;">Preferred Visit Date</td><td align="right" style="font-weight:600;color:#0B192C;">${escapeHtml(visitDateLabel)}</td></tr>
                </table>
              </td>
            </tr>

            ${buildAssignedTeamHtml(booking)}

            <!-- Footer -->
            <tr>
              <td style="background:#0B192C;padding:16px 28px;text-align:center;color:#94A3B8;font-size:12px;">
                Need urgent support? Call our toll-free desk at <strong style="color:#FFFFFF;">1800-419-7873</strong>.
              </td>
            </tr>
          </table>
        </body>
      </html>
    `;

    const mailOptions = {
      from: `"AquaCore Care" <${emailUser}>`,
      to: booking.email,
      subject: `AquaCore Booking & Payment Receipt — ${booking.ticketId}`,
      html,
      attachments: asset
        ? [
            {
              filename: asset.filename,
              path: asset.filePath,
              cid: 'purifier-product-image',
            },
          ]
        : [],
    };

    await dispatchMailWithTimeout(transporter, mailOptions);
    console.log(`[email] Receipt sent to ${booking.email} for ${booking.ticketId}`);
    return { sent: true };
  } catch (error) {
    console.error('[email] failed:', error);
    return { sent: false };
  }
}

/**
 * Sends a team assignment update email containing full team leader and worker details
 * whenever the Admin assigns or reassigns a ServiceTeam to a customer booking.
 */
export async function sendTeamAssignmentEmail(booking) {
  const mailer = createEmailTransporter();
  if (!mailer) {
    console.log('[email] EMAIL_USER or EMAIL_PASS missing — skipping team assignment email.');
    return { sent: false };
  }

  if (!booking?.email || !booking?.assignedTeamName) {
    console.log('[email] Missing customer email or assigned team — skipping team assignment email.');
    return { sent: false };
  }

  try {
    const { transporter, emailUser } = mailer;
    const asset = resolvePurifierAssetPath(booking.purifierModel);
    const hasInlineImage = Boolean(asset);
    const planLabel = booking.amsPlan || booking.planName || 'Standard Service';
    const visitDateLabel = booking.preferredDate
      ? new Date(booking.preferredDate).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : 'Next available slot';

    const html = `
      <!doctype html>
      <html>
        <body style="margin:0;padding:24px;background-color:#F4F9FD;font-family:Arial,Helvetica,sans-serif;color:#1E293B;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #DCE8F3;">
            <tr>
              <td style="background:#0B192C;padding:24px 28px;color:#FFFFFF;">
                <div style="font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#38BDF8;font-weight:700;">
                  AquaCore Water Technologies
                </div>
                <h1 style="margin:6px 0 0;font-size:22px;line-height:1.3;color:#FFFFFF;">
                  Service &amp; Installation Team Assigned
                </h1>
              </td>
            </tr>

            <tr>
              <td style="padding:18px 28px;background:#E6F3FA;border-bottom:1px solid #DCE8F3;">
                <div style="font-size:11px;text-transform:uppercase;color:#475569;font-weight:700;">Ticket ID</div>
                <div style="font-size:22px;font-weight:800;color:#0077B6;margin-top:2px;">${escapeHtml(booking.ticketId)}</div>
                <p style="margin:6px 0 0;font-size:13px;color:#334155;">
                  Hi ${escapeHtml(booking.customerName)}, here are the full details of the AquaCore team assigned for your service.
                </p>
              </td>
            </tr>

            <tr>
              <td style="padding:20px 28px 12px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #DCE8F3;border-radius:12px;background:#F8FBFE;">
                  <tr>
                    ${
                      hasInlineImage
                        ? `<td width="110" style="padding:12px;vertical-align:middle;">
                             <img src="cid:purifier-product-image" alt="${escapeHtml(booking.purifierModel)}" width="90" style="display:block;border-radius:8px;width:90px;height:auto;object-fit:cover;" />
                           </td>`
                        : ''
                    }
                    <td style="padding:14px;vertical-align:middle;">
                      <div style="font-size:15px;font-weight:700;color:#0B192C;">${escapeHtml(booking.purifierModel)}</div>
                      <div style="font-size:12px;color:#475569;margin-top:4px;">
                        Service: <strong style="color:#0B192C;">${escapeHtml(booking.serviceType)}</strong> &middot;
                        Plan: <strong style="color:#0B192C;">${escapeHtml(planLabel)}</strong><br/>
                        Location: <strong style="color:#0B192C;">${escapeHtml(booking.cityPincode)}</strong> &middot;
                        Preferred Visit: <strong style="color:#0B192C;">${escapeHtml(visitDateLabel)}</strong>
                      </div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            ${buildAssignedTeamHtml(booking)}

            <tr>
              <td style="background:#0B192C;padding:16px 28px;text-align:center;color:#94A3B8;font-size:12px;">
                Need urgent support? Call our toll-free desk at <strong style="color:#FFFFFF;">1800-419-7873</strong>.
              </td>
            </tr>
          </table>
        </body>
      </html>
    `;

    const mailOptions = {
      from: `"AquaCore Care" <${emailUser}>`,
      to: booking.email,
      subject: `AquaCore Service Team Assigned — ${booking.ticketId}`,
      html,
      attachments: asset
        ? [
            {
              filename: asset.filename,
              path: asset.filePath,
              cid: 'purifier-product-image',
            },
          ]
        : [],
    };

    await dispatchMailWithTimeout(transporter, mailOptions);
    console.log(`[email] Team assignment sent to ${booking.email} for ${booking.ticketId}`);
    return { sent: true };
  } catch (error) {
    console.error('[email] team assignment failed:', error);
    return { sent: false };
  }
}

export default sendEmailReceipt;
