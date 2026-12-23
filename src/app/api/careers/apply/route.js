import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import db from "../../../../../prisma/db.js";
import { sendCareerToMondayCRM } from "@/lib/monday_career_crm";
import { sendCareerApplicationEmail } from "@/lib/mailer";
import { LeadCsvService } from "@/lib/lead_csv_service";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_RESUME_EXTS = new Set([".doc", ".pdf", ".docx", ".rtf", ".odt"]);

function sanitizeFilename(name) {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
}

function parseOptionalInt(val) {
  if (val === null || val === undefined || String(val).trim() === "") return null;
  const num = Number(val);
  return Number.isFinite(num) ? Math.trunc(num) : null;
}

export async function POST(request) {
  try {
    const formData = await request.formData();

    // Honeypot anti-spam check
    const honeypot = formData.get("website_url");
    if (honeypot && String(honeypot).trim() !== "") {
      return NextResponse.json({
        success: true,
        message: "Application submitted successfully!",
      });
    }

    const fullName = String(formData.get("fullName") || "").trim();
    const phoneCountryCode = String(formData.get("phoneCountryCode") || "+91").trim();
    const phoneCountryShortName = String(formData.get("phoneCountryShortName") || "IN").trim();
    const phoneNumberRaw = String(formData.get("phoneNumber") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const gender = String(formData.get("gender") || "").trim();
    const nationalityCode = String(formData.get("nationalityCode") || "").trim();
    const nationalityName = String(formData.get("nationalityName") || "").trim();
    const dateOfBirth = String(formData.get("dateOfBirth") || "").trim();
    const experienceYears = parseOptionalInt(formData.get("experienceYears"));
    const experienceMonths = parseOptionalInt(formData.get("experienceMonths"));
    const currentSalary = String(formData.get("currentSalary") || "").trim();
    const expectedSalary = String(formData.get("expectedSalary") || "").trim();
    const availableToJoin = parseOptionalInt(formData.get("availableToJoin"));
    const currentLocation = String(formData.get("currentLocation") || "").trim();
    const experienceDetails = String(formData.get("experienceDetails") || "").trim();
    const educationDetails = String(formData.get("educationDetails") || "").trim();
    const skills = String(formData.get("skills") || "").trim();
    const jobIdRaw = formData.get("jobId");
    const jobTitle = String(formData.get("jobTitle") || "").trim();
    const submittedPageUrl = String(formData.get("submittedPageUrl") || "").trim();

    const resumeFile = formData.get("resume");
    const additionalDocsFile = formData.get("additionalDocs");

    // Validate required fields
    if (!fullName) {
      return NextResponse.json({ success: false, error: "Full Name is required." }, { status: 400 });
    }
    if (!phoneNumberRaw) {
      return NextResponse.json({ success: false, error: "Mobile Phone is required." }, { status: 400 });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ success: false, error: "A valid Email is required." }, { status: 400 });
    }
    if (!gender) {
      return NextResponse.json({ success: false, error: "Gender is required." }, { status: 400 });
    }
    if (!resumeFile || typeof resumeFile === "string" || resumeFile.size === 0) {
      return NextResponse.json({ success: false, error: "Resume file is required." }, { status: 400 });
    }

    if (experienceMonths !== null && (experienceMonths < 0 || experienceMonths > 11)) {
      return NextResponse.json(
        { success: false, error: "Experience – Months must be between 0 and 11." },
        { status: 400 }
      );
    }

    // Validate Resume file
    if (resumeFile.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, error: "Resume file must not exceed 10MB." },
        { status: 400 }
      );
    }
    const resumeExt = path.extname(resumeFile.name || "").toLowerCase();
    if (!ALLOWED_RESUME_EXTS.has(resumeExt)) {
      return NextResponse.json(
        { success: false, error: "Resume must be .doc, .pdf, .docx, .rtf, or .odt format." },
        { status: 400 }
      );
    }

    // Validate Additional Documents file if provided
    let hasAdditionalDocs = false;
    if (additionalDocsFile && typeof additionalDocsFile !== "string" && additionalDocsFile.size > 0) {
      if (additionalDocsFile.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { success: false, error: "Additional Documents file must not exceed 10MB." },
          { status: 400 }
        );
      }
      hasAdditionalDocs = true;
    }

    const mobilePhone = phoneNumberRaw.startsWith("+")
      ? phoneNumberRaw
      : `${phoneCountryCode}${phoneNumberRaw.replace(/^0+/, "")}`;

    // Save uploaded files locally
    const uploadDir = path.join(process.cwd(), "public", "uploads", "careers");
    await mkdir(uploadDir, { recursive: true });
    const timestamp = Date.now();

    const resumeBuffer = Buffer.from(await resumeFile.arrayBuffer());
    const resumeFilename = `${timestamp}-resume-${sanitizeFilename(resumeFile.name)}`;
    await writeFile(path.join(uploadDir, resumeFilename), resumeBuffer);
    const resumePath = `/uploads/careers/${resumeFilename}`;

    let additionalDocsPath = null;
    let additionalDocsBuffer = null;
    if (hasAdditionalDocs) {
      additionalDocsBuffer = Buffer.from(await additionalDocsFile.arrayBuffer());
      const addFilename = `${timestamp}-doc-${sanitizeFilename(additionalDocsFile.name)}`;
      await writeFile(path.join(uploadDir, addFilename), additionalDocsBuffer);
      additionalDocsPath = `/uploads/careers/${addFilename}`;
    }

    const jobId = parseOptionalInt(jobIdRaw);

    // Save to database
    const application = await db.careerApplication.create({
      data: {
        jobId: jobId || null,
        jobTitle: jobTitle || null,
        fullName,
        mobilePhone,
        email,
        gender,
        nationality: nationalityName || null,
        resumePath,
        additionalDocsPath,
        dateOfBirth: dateOfBirth || null,
        experienceYears,
        experienceMonths,
        currentSalary: currentSalary || null,
        expectedSalary: expectedSalary || null,
        availableToJoin,
        currentLocation: currentLocation || null,
        experienceDetails: experienceDetails || null,
        educationDetails: educationDetails || null,
        skills: skills || null,
        submittedPageUrl: submittedPageUrl || null,
      },
    });

    const crmPayload = {
      fullName,
      mobilePhone,
      phoneCountryShortName,
      email,
      gender,
      nationalityCode,
      nationalityName,
      dateOfBirth,
      experienceYears,
      experienceMonths,
      currentSalary,
      expectedSalary,
      availableToJoin,
      currentLocation,
      experienceDetails,
      educationDetails,
      skills,
      jobTitle,
      submittedPageUrl,
    };

    const crmFiles = {
      resume: {
        buffer: resumeBuffer,
        name: resumeFile.name,
        type: resumeFile.type,
      },
      additionalDocs: hasAdditionalDocs
        ? {
            buffer: additionalDocsBuffer,
            name: additionalDocsFile.name,
            type: additionalDocsFile.type,
          }
        : null,
    };

    // Push to Monday.com CRM + upload files, and send SMTP email notification
    const [crmResult] = await Promise.all([
      sendCareerToMondayCRM(crmPayload, crmFiles),
      sendCareerApplicationEmail(crmPayload, crmFiles),
    ]);

    const mondayItemId = crmResult?.success && crmResult.itemId ? crmResult.itemId : null;
    if (mondayItemId) {
      await db.careerApplication.update({
        where: { id: application.id },
        data: { mondayItemId },
      });
    }

    // Append to combined CSV (non-blocking on failure)
    try {
      const expText = [
        experienceYears !== null ? `${experienceYears}y` : "",
        experienceMonths !== null ? `${experienceMonths}m` : "",
      ]
        .filter(Boolean)
        .join(" ");

      const detailsParts = [
        currentLocation ? `Location: ${currentLocation}` : "",
        skills ? `Skills: ${skills}` : "",
        experienceDetails ? `Experience: ${experienceDetails}` : "",
      ].filter(Boolean);

      await LeadCsvService.appendLead({
        leadType: "Career",
        name: fullName,
        email,
        phone: mobilePhone,
        companyOrPosition: jobTitle || "General Application",
        servicesOrExperience: expText,
        budgetOrNationality: nationalityName || "",
        messageOrDetails: detailsParts.join(" | "),
        pageUrl: submittedPageUrl || "",
        mondayStatus: mondayItemId ? "Synced" : "Not Synced",
        mondayItemId: mondayItemId || "",
        submittedAt: application.createdAt.toISOString(),
      });
    } catch (csvError) {
      console.error("CSV append error (career):", csvError);
    }

    return NextResponse.json({
      success: true,
      message: "Your application has been submitted successfully!",
      applicationId: application.id,
      mondaySynced: Boolean(crmResult?.success),
    });
  } catch (error) {
    console.error("Career application submission error:", error);
    return NextResponse.json(
      { success: false, error: "An error occurred while submitting your application. Please try again." },
      { status: 500 }
    );
  }
}
