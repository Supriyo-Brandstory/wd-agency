import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import db from "../../../../../../prisma/db.js";
import CommonBanner from "../../../component/pages/common/CommonBanner";
import bannerimages from "@/app/(frontend)/assets/images/contact/banner.webp";
import CareerApplicationForm from "../../../component/pages/careers/CareerApplicationForm";
import styles from "../careers.module.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const job = await db.jobPosting.findUnique({ where: { slug } });
  if (!job) {
    return { title: "Job Not Found | Careers" };
  }
  return {
    title: `${job.title} | Careers`,
    description: job.shortDescription || `Apply for ${job.title}`,
  };
}

export default async function JobDetailApplyPage({ params }) {
  const { slug } = await params;
  const job = await db.jobPosting.findUnique({
    where: { slug },
  });

  if (!job || !job.isActive) {
    notFound();
  }

  return (
    <>
      <CommonBanner
        bannerImage={`url(${bannerimages.src})`}
        title={job.title}
        subtitle={
          job.shortDescription ||
          [job.department, job.location, job.jobType].filter(Boolean).join(" • ")
        }
      />

      <section className={`frame-1200 ${styles.careersSection}`}>
        <Link href="/careers" className={styles.backLink}>
          ← Back to All Open Positions
        </Link>

        <div className={styles.detailLayout}>
          {/* Left Column: Job Details */}
          <div className={styles.jobDetailCard}>
            <h2 className={styles.detailTitle}>{job.title}</h2>
            <div className={styles.badges}>
              {job.department && <span className={styles.badge}>{job.department}</span>}
              {job.location && <span className={styles.badge}>{job.location}</span>}
              {job.jobType && <span className={styles.badge}>{job.jobType}</span>}
              {job.experience && <span className={styles.badge}>{job.experience}</span>}
              {job.salary && <span className={styles.badge}>{job.salary}</span>}
            </div>

            <div className={styles.detailBlock}>
              <h3 className={styles.detailBlockTitle}>Job Description</h3>
              <div
                className={styles.richContent}
                dangerouslySetInnerHTML={{ __html: job.description }}
              />
            </div>

            {job.requirements && job.requirements.trim() !== "" && (
              <div className={styles.detailBlock}>
                <h3 className={styles.detailBlockTitle}>Requirements &amp; Qualifications</h3>
                <div
                  className={styles.richContent}
                  dangerouslySetInnerHTML={{ __html: job.requirements }}
                />
              </div>
            )}
          </div>

          {/* Right Column: Apply Form */}
          <div className={styles.stickyForm}>
            <CareerApplicationForm jobId={job.id} jobTitle={job.title} />
          </div>
        </div>
      </section>
    </>
  );
}
