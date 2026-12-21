"use server";

import db from "../../../../../prisma/db.js";
import { verifyAdmin } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function getJobPostings() {
  await verifyAdmin();
  try {
    const jobs = await db.jobPosting.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { applications: true },
        },
      },
    });
    return jobs;
  } catch (error) {
    console.error("Error fetching job postings:", error);
    return [];
  }
}

export async function getJobPostingById(id) {
  await verifyAdmin();
  try {
    return await db.jobPosting.findUnique({
      where: { id: Number(id) },
    });
  } catch (error) {
    console.error("Error fetching job posting:", error);
    return null;
  }
}

export async function createJobPosting(data) {
  await verifyAdmin();
  try {
    if (!data.title || !data.slug || !data.description) {
      return { success: false, error: "Title, slug, and description are required." };
    }

    const existing = await db.jobPosting.findUnique({
      where: { slug: data.slug.trim() },
    });
    if (existing) {
      return { success: false, error: "A job posting with this slug already exists." };
    }

    const job = await db.jobPosting.create({
      data: {
        title: data.title.trim(),
        slug: data.slug.trim(),
        department: data.department?.trim() || null,
        location: data.location?.trim() || null,
        jobType: data.jobType?.trim() || null,
        experience: data.experience?.trim() || null,
        salary: data.salary?.trim() || null,
        shortDescription: data.shortDescription?.trim() || null,
        description: data.description,
        requirements: data.requirements || null,
        isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
      },
    });

    revalidatePath("/careers");
    revalidatePath(`/careers/${job.slug}`);
    return { success: true, data: job };
  } catch (error) {
    console.error("Error creating job posting:", error);
    return { success: false, error: error.message };
  }
}

export async function updateJobPosting(id, data) {
  await verifyAdmin();
  try {
    if (!data.title || !data.slug || !data.description) {
      return { success: false, error: "Title, slug, and description are required." };
    }

    const existing = await db.jobPosting.findFirst({
      where: {
        slug: data.slug.trim(),
        NOT: { id: Number(id) },
      },
    });
    if (existing) {
      return { success: false, error: "Another job posting already uses this slug." };
    }

    const job = await db.jobPosting.update({
      where: { id: Number(id) },
      data: {
        title: data.title.trim(),
        slug: data.slug.trim(),
        department: data.department?.trim() || null,
        location: data.location?.trim() || null,
        jobType: data.jobType?.trim() || null,
        experience: data.experience?.trim() || null,
        salary: data.salary?.trim() || null,
        shortDescription: data.shortDescription?.trim() || null,
        description: data.description,
        requirements: data.requirements || null,
        isActive: Boolean(data.isActive),
      },
    });

    revalidatePath("/careers");
    revalidatePath(`/careers/${job.slug}`);
    return { success: true, data: job };
  } catch (error) {
    console.error("Error updating job posting:", error);
    return { success: false, error: error.message };
  }
}

export async function toggleJobStatus(id, isActive) {
  await verifyAdmin();
  try {
    const job = await db.jobPosting.update({
      where: { id: Number(id) },
      data: { isActive: Boolean(isActive) },
    });
    revalidatePath("/careers");
    revalidatePath(`/careers/${job.slug}`);
    return { success: true, data: job };
  } catch (error) {
    console.error("Error toggling job status:", error);
    return { success: false, error: error.message };
  }
}

export async function deleteJobPosting(id) {
  await verifyAdmin();
  try {
    const job = await db.jobPosting.delete({
      where: { id: Number(id) },
    });
    revalidatePath("/careers");
    revalidatePath(`/careers/${job.slug}`);
    return { success: true };
  } catch (error) {
    console.error("Error deleting job posting:", error);
    return { success: false, error: error.message };
  }
}

export async function getCareerApplications(page = 1, limit = 10) {
  await verifyAdmin();
  try {
    const skip = (page - 1) * limit;
    const [applications, total] = await Promise.all([
      db.careerApplication.findMany({
        skip,
        take: limit,
        orderBy: { id: "desc" },
        include: {
          job: {
            select: { title: true, slug: true },
          },
        },
      }),
      db.careerApplication.count(),
    ]);
    return { applications, total };
  } catch (error) {
    console.error("Error fetching career applications:", error);
    return { applications: [], total: 0 };
  }
}

export async function deleteCareerApplication(id) {
  await verifyAdmin();
  try {
    await db.careerApplication.delete({
      where: { id: Number(id) },
    });
    return { success: true };
  } catch (error) {
    console.error("Error deleting career application:", error);
    return { success: false, error: error.message };
  }
}
