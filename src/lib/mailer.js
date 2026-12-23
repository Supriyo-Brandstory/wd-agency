import nodemailer from "nodemailer";

const DEFAULT_SMTP_USER = "info@websitedevelopmentagency.ae";
const DEFAULT_SMTP_PASS = "qpdm fjai ffbm hrli";
const DEFAULT_SMTP_TO = "leads@brandstory.in, bala@brandstory.in";

function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getMailConfig() {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER || DEFAULT_SMTP_USER;
  const pass = process.env.SMTP_PASS || DEFAULT_SMTP_PASS;
  const from = process.env.SMTP_FROM || user;
  const to = process.env.SMTP_TO || DEFAULT_SMTP_TO;
  const cc = process.env.SMTP_CC || "";

  return { host, port, user, pass, from, to, cc };
}

function createTransporter(config) {
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });
}

function buildRowsHtml(rows) {
  return rows
    .filter(([, value]) => value !== null && value !== undefined && String(value).trim() !== "")
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding: 8px 12px; border: 1px solid #e5e7eb; font-weight: 600; background: #f9fafb; width: 200px; vertical-align: top;">${escapeHtml(label)}</td>
          <td style="padding: 8px 12px; border: 1px solid #e5e7eb; white-space: pre-wrap;">${escapeHtml(value)}</td>
        </tr>`
    )
    .join("");
}

/**
 * Send a contact / enquiry form notification email via Gmail SMTP.
 */
export async function sendContactEnquiryEmail(data) {
  try {
    const config = getMailConfig();
    const transporter = createTransporter(config);

    const rowsHtml = buildRowsHtml([
      ["Full Name", data.fullName],
      ["Email Address", data.emailAddress],
      ["Phone Number", data.phoneNumber],
      ["Company Name", data.companyName],
      ["Service Interested In", data.serviceInterestedIn],
      ["Project Budget", data.projectBudget],
      ["Project Details", data.projectDetails],
      ["Submitted Page URL", data.submitted_page_url],
    ]);

    const subjectName = data.companyName || data.fullName || "New Enquiry";

    const info = await transporter.sendMail({
      from: `"Website Development Agency" <${config.from}>`,
      to: config.to,
      cc: config.cc || undefined,
      replyTo: data.emailAddress || undefined,
      subject: `New Contact Enquiry: ${subjectName}`,
      html: `
        <div style="font-family: Arial, sans-serif; color: #111827; max-width: 680px;">
          <h2 style="margin-bottom: 16px;">New Contact / Enquiry Submission</h2>
          <table style="border-collapse: collapse; width: 100%; font-size: 14px;">
            ${rowsHtml}
          </table>
        </div>
      `,
    });

    console.log("Contact enquiry email sent:", {
      messageId: info.messageId,
      accepted: info.accepted,
      rejected: info.rejected,
    });

    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Contact enquiry email error:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Send a career application notification email via Gmail SMTP with attachments.
 */
export async function sendCareerApplicationEmail(data, files = {}) {
  try {
    const config = getMailConfig();
    const transporter = createTransporter(config);

    const experience =
      data.experienceYears !== null && data.experienceYears !== undefined
        ? `${data.experienceYears} yr(s) ${data.experienceMonths || 0} mo(s)`
        : data.experienceMonths !== null && data.experienceMonths !== undefined
          ? `${data.experienceMonths} mo(s)`
          : "";

    const rowsHtml = buildRowsHtml([
      ["Applied Role", data.jobTitle],
      ["Full Name", data.fullName],
      ["Mobile Phone", data.mobilePhone],
      ["Email", data.email],
      ["Gender", data.gender],
      ["Nationality", data.nationalityName],
      ["Date of Birth", data.dateOfBirth],
      ["Total Experience", experience],
      ["Current Salary", data.currentSalary],
      ["Expected Salary", data.expectedSalary],
      ["Available to Join (Days)", data.availableToJoin],
      ["Current Location", data.currentLocation],
      ["Experience Details", data.experienceDetails],
      ["Education Details", data.educationDetails],
      ["Skills", data.skills],
      ["Submitted Page URL", data.submittedPageUrl],
    ]);

    const attachments = [];
    if (files.resume?.buffer && files.resume?.name) {
      attachments.push({
        filename: files.resume.name,
        content: files.resume.buffer,
        contentType: files.resume.type || undefined,
      });
    }
    if (files.additionalDocs?.buffer && files.additionalDocs?.name) {
      attachments.push({
        filename: files.additionalDocs.name,
        content: files.additionalDocs.buffer,
        contentType: files.additionalDocs.type || undefined,
      });
    }

    const subjectRole = data.jobTitle ? ` - ${data.jobTitle}` : "";

    const info = await transporter.sendMail({
      from: `"Website Development Agency" <${config.from}>`,
      to: config.to,
      cc: config.cc || undefined,
      replyTo: data.email || undefined,
      subject: `New Career Application: ${data.fullName || "Candidate"}${subjectRole}`,
      html: `
        <div style="font-family: Arial, sans-serif; color: #111827; max-width: 680px;">
          <h2 style="margin-bottom: 16px;">New Career Application</h2>
          <table style="border-collapse: collapse; width: 100%; font-size: 14px;">
            ${rowsHtml}
          </table>
        </div>
      `,
      attachments,
    });

    console.log("Career application email sent:", {
      messageId: info.messageId,
      accepted: info.accepted,
      rejected: info.rejected,
    });

    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Career application email error:", error);
    return { success: false, error: error.message };
  }
}
