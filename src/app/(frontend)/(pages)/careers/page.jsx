import React from "react";
import Link from "next/link";
import db from "../../../../../prisma/db.js";
import CommonBanner from "../../component/pages/common/CommonBanner";
import bannerimages from "@/app/(frontend)/assets/images/contact/banner.webp";
import CareerApplicationForm from "../../component/pages/careers/CareerApplicationForm";
import styles from "./careers.module.css";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Careers | Website Development Agency",
  description:
    "Explore exciting career opportunities and join our growing team of web developers, designers, and digital strategists.",
};

export default async function CareersPage() {
  const jobs = await db.jobPosting.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      <CommonBanner
        bannerImage={`url(${bannerimages.src})`}
        title="Careers"
        subtitle="Join our team of passionate builders, designers, and problem solvers shaping modern digital experiences."
      />

      <section className={`frame-1200 ${styles.careersSection}`}>
        {jobs.length === 0 ? (
          <div className={styles.directFormContainer}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Join Our Team</h2>
              <p className={styles.sectionSubtitle}>
                We are always looking for talented individuals. Submit your application below and our HR team will reach out when a suitable role opens up.
              </p>
            </div>
            <CareerApplicationForm />
          </div>
        ) : (
          <>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Open Positions</h2>
              <p className={styles.sectionSubtitle}>
                Select a role below to view the full job description and submit your application.
              </p>
            </div>

            <div className={styles.jobsGrid}>
              {jobs.map((job) => (
                <article key={job.id} className={styles.jobCard}>
                  <div>
                    <h3 className={styles.jobTitle}>{job.title}</h3>
                    <div className={styles.badges}>
                      {job.department && <span className={styles.badge}>{job.department}</span>}
                      {job.location && <span className={styles.badge}>{job.location}</span>}
                      {job.jobType && <span className={styles.badge}>{job.jobType}</span>}
                      {job.experience && <span className={styles.badge}>{job.experience}</span>}
                      {job.salary && <span className={styles.badge}>{job.salary}</span>}
                    </div>
                    {job.shortDescription && (
                      <p className={styles.jobSummary}>{job.shortDescription}</p>
                    )}
                  </div>
                  <Link href={`/careers/${job.slug}`} className={styles.applyLink}>
                    View Details &amp; Apply →
                  </Link>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </>
  );
}
