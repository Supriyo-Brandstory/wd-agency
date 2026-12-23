"use server";

import db from '../../../../../prisma/db';
import { verifyAdmin } from "@/lib/auth";
import { sendContactEnquiryEmail } from "@/lib/mailer";
import { sendToMondayCRM } from "@/lib/monday_crm";
import { LeadCsvService } from "@/lib/lead_csv_service";

export async function createEnquiry(data) {
  try {
    // Optional: Validate required fields
    if (!data.fullName || !data.emailAddress) {
      throw new Error("Full name and email address are required");
    }

    let enquiry = await db.enquiry.create({
      data: {
        fullName: data.fullName,
        emailAddress: data.emailAddress,
        phoneNumber: data.phoneNumber || "",
        companyName: data.companyName || "",
        serviceInterestedIn: data.serviceInterestedIn || "",
        projectBudget: data.projectBudget || "",
        projectDetails: data.projectDetails || "",
        submitted_page_url: data.submitted_page_url || "",
      },
    });

    // Push to Monday.com CRM and save mondayItemId
    let mondayItemId = null;
    try {
      const crmResult = await sendToMondayCRM(data);
      if (crmResult?.success && crmResult.itemId) {
        mondayItemId = crmResult.itemId;
        enquiry = await db.enquiry.update({
          where: { id: enquiry.id },
          data: { mondayItemId },
        });
      }
    } catch (crmError) {
      console.error("Monday CRM sync error:", crmError);
    }

    // Append to combined CSV (non-blocking on failure)
    try {
      await LeadCsvService.appendLead({
        leadType: "Contact Us",
        name: data.fullName,
        email: data.emailAddress,
        phone: data.phoneNumber || "",
        companyOrPosition: data.companyName || "",
        servicesOrExperience: data.serviceInterestedIn || "",
        budgetOrNationality: data.projectBudget || "",
        messageOrDetails: data.projectDetails || "",
        pageUrl: data.submitted_page_url || "",
        mondayStatus: mondayItemId ? "Synced" : "Not Synced",
        mondayItemId: mondayItemId || "",
        submittedAt: enquiry.createdAt.toISOString(),
      });
    } catch (csvError) {
      console.error("CSV append error (contact):", csvError);
    }

    // Non-blocking SMTP email notification
    try {
      await sendContactEnquiryEmail(data);
    } catch (mailError) {
      console.error("SMTP email error (contact):", mailError);
    }

    return { success: true, data: enquiry };
  } catch (error) {
    console.error("Error creating enquiry:", error);
    return { success: false, error: error.message };
  }
}

export async function getEnquiries(page = 1, limit = 10) {
  await verifyAdmin();
  try {
    const skip = (page - 1) * limit;

    const enquiries = await db.enquiry.findMany({
      skip,
      take: limit,
      orderBy: {
        id: 'desc', // last added first
      },
    });

    const total = await db.enquiry.count();

    return { enquiries, total };
  } catch (error) {
    console.error("Error fetching enquiries:", error);
    return { enquiries: [], total: 0 };
  }
}

export async function deleteEnquiry(id) {
  await verifyAdmin();
  try {
    const enquiry = await db.enquiry.delete({
      where: { id: Number(id) },
    });
    return enquiry;
  } catch (error) {
    console.error("Error deleting enquiry:", error);
    return { success: false, error: error.message };
  }
}


