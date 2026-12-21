"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  getJobPostings,
  toggleJobStatus,
  deleteJobPosting,
  getCareerApplications,
  deleteCareerApplication,
} from "./actions";
import Pagination from "@/app/admin/components/Pagination";

export default function AdminCareerPage() {
  const [activeTab, setActiveTab] = useState("jobs");
  const [jobs, setJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(true);

  const [applications, setApplications] = useState([]);
  const [appsLoading, setAppsLoading] = useState(true);
  const [appPage, setAppPage] = useState(1);
  const [appTotal, setAppTotal] = useState(0);
  const [selectedApp, setSelectedApp] = useState(null);
  const limit = 10;

  async function loadJobs() {
    setJobsLoading(true);
    const data = await getJobPostings();
    setJobs(data || []);
    setJobsLoading(false);
  }

  async function loadApplications(targetPage = appPage) {
    setAppsLoading(true);
    const { applications: apps, total } = await getCareerApplications(targetPage, limit);
    setApplications(apps || []);
    setAppTotal(total || 0);
    setAppsLoading(false);
  }

  useEffect(() => {
    loadJobs();
  }, []);

  useEffect(() => {
    loadApplications(appPage);
  }, [appPage]);

  const handleToggleStatus = async (job) => {
    await toggleJobStatus(job.id, !job.isActive);
    await loadJobs();
  };

  const handleDeleteJob = async (id) => {
    if (confirm("Are you sure you want to delete this job posting?")) {
      await deleteJobPosting(id);
      await loadJobs();
    }
  };

  const handleDeleteApp = async (id) => {
    if (confirm("Are you sure you want to delete this application?")) {
      await deleteCareerApplication(id);
      if (applications.length === 1 && appPage > 1) {
        setAppPage(appPage - 1);
      } else {
        await loadApplications(appPage);
      }
    }
  };

  const totalAppPages = Math.ceil(appTotal / limit);

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Career Management</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage job postings and view candidate applications synced with Monday.com CRM
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/careers"
            target="_blank"
            className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            View Live Careers Page
          </Link>
          <Link
            href="/admin/dashboard/career/create"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium shadow-sm"
          >
            + Post New Job
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        <button
          onClick={() => setActiveTab("jobs")}
          className={`px-5 py-2.5 text-sm font-semibold rounded-t-lg transition-colors ${
            activeTab === "jobs"
              ? "bg-white text-indigo-600 border border-b-0 border-gray-200"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          Job Postings ({jobs.length})
        </button>
        <button
          onClick={() => setActiveTab("applications")}
          className={`px-5 py-2.5 text-sm font-semibold rounded-t-lg transition-colors ${
            activeTab === "applications"
              ? "bg-white text-indigo-600 border border-b-0 border-gray-200"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          Applications ({appTotal})
        </button>
      </div>

      {/* Job Postings Tab */}
      {activeTab === "jobs" && (
        <div className="bg-white shadow rounded-lg overflow-hidden">
          {jobsLoading ? (
            <p className="p-6 text-gray-600">Loading job postings...</p>
          ) : jobs.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    {["Job Title", "Department", "Location", "Type", "Applicants", "Status", "Actions"].map((h) => (
                      <th
                        key={h}
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {jobs.map((job) => (
                    <tr key={job.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                        <div>{job.title}</div>
                        <div className="text-xs text-gray-400 font-normal">/careers/{job.slug}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {job.department || "—"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {job.location || "—"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {job.jobType || "—"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {job._count?.applications ?? 0}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <button
                          onClick={() => handleToggleStatus(job)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            job.isActive
                              ? "bg-green-100 text-green-800 hover:bg-green-200"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          }`}
                        >
                          {job.isActive ? "Active" : "Inactive"}
                        </button>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex gap-2">
                          <Link
                            href={`/careers/${job.slug}`}
                            target="_blank"
                            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded-md text-xs font-medium"
                          >
                            View
                          </Link>
                          <Link
                            href={`/admin/dashboard/career/edit/${job.id}`}
                            className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-md text-xs font-medium"
                          >
                            Edit
                          </Link>
                          <button
                            onClick={() => handleDeleteJob(job.id)}
                            className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-md text-xs font-medium"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-10 text-center text-gray-500">
              <p className="mb-3">No job postings yet. When no active jobs are posted, the main /careers page displays the application form directly.</p>
              <Link
                href="/admin/dashboard/career/create"
                className="inline-block px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
              >
                + Post Your First Job
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Applications Tab */}
      {activeTab === "applications" && (
        <div className="bg-white shadow rounded-lg overflow-hidden">
          {appsLoading ? (
            <p className="p-6 text-gray-600">Loading applications...</p>
          ) : applications.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      {["Candidate", "Applied Role", "Email", "Mobile", "Resume", "Monday CRM", "Actions"].map((h) => (
                        <th
                          key={h}
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {applications.map((app) => (
                      <tr key={app.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {app.fullName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {app.jobTitle || app.job?.title || "General Application"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {app.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {app.mobilePhone}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {app.resumePath ? (
                            <a
                              href={app.resumePath}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-indigo-600 hover:underline font-medium"
                            >
                              Download
                            </a>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {app.mondayItemId ? (
                            <span className="px-2.5 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                              Synced (#{app.mondayItemId})
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-semibold">
                              Not Synced
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <div className="flex gap-2">
                            <button
                              onClick={() => setSelectedApp(app)}
                              className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-md text-xs font-medium"
                            >
                              View
                            </button>
                            <button
                              onClick={() => handleDeleteApp(app.id)}
                              className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-md text-xs font-medium"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {totalAppPages > 1 && (
                <div className="p-4 border-t border-gray-200">
                  <Pagination
                    currentPage={appPage}
                    totalPages={totalAppPages}
                    onPageChange={setAppPage}
                  />
                </div>
              )}
            </>
          ) : (
            <p className="p-8 text-center text-gray-500">No career applications submitted yet.</p>
          )}
        </div>
      )}

      {/* Application Detail Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <h2 className="text-xl font-bold text-gray-900">
                Application: {selectedApp.fullName}
              </h2>
              <button
                onClick={() => setSelectedApp(null)}
                className="text-gray-500 hover:text-gray-800 text-xl font-bold"
              >
                ×
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-700">
              <div><strong>Applied Role:</strong> {selectedApp.jobTitle || "General Application"}</div>
              <div><strong>Email:</strong> {selectedApp.email}</div>
              <div><strong>Mobile Phone:</strong> {selectedApp.mobilePhone}</div>
              <div><strong>Gender:</strong> {selectedApp.gender}</div>
              <div><strong>Nationality:</strong> {selectedApp.nationality || "—"}</div>
              <div><strong>Date of Birth:</strong> {selectedApp.dateOfBirth || "—"}</div>
              <div>
                <strong>Experience:</strong>{" "}
                {selectedApp.experienceYears ?? 0} yrs {selectedApp.experienceMonths ?? 0} mos
              </div>
              <div><strong>Available To Join:</strong> {selectedApp.availableToJoin ? `${selectedApp.availableToJoin} days` : "—"}</div>
              <div><strong>Current Salary (INR):</strong> {selectedApp.currentSalary || "—"}</div>
              <div><strong>Expected Salary (INR):</strong> {selectedApp.expectedSalary || "—"}</div>
              <div><strong>Current Location:</strong> {selectedApp.currentLocation || "—"}</div>
              <div><strong>Monday Item ID:</strong> {selectedApp.mondayItemId || "—"}</div>
            </div>
            <div className="mt-4 space-y-3 text-sm text-gray-700">
              <div>
                <strong>Experience Details:</strong>
                <p className="mt-1 whitespace-pre-wrap bg-gray-50 p-3 rounded border">{selectedApp.experienceDetails || "—"}</p>
              </div>
              <div>
                <strong>Education Details:</strong>
                <p className="mt-1 whitespace-pre-wrap bg-gray-50 p-3 rounded border">{selectedApp.educationDetails || "—"}</p>
              </div>
              <div>
                <strong>Skills:</strong>
                <p className="mt-1 whitespace-pre-wrap bg-gray-50 p-3 rounded border">{selectedApp.skills || "—"}</p>
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                {selectedApp.resumePath && (
                  <a
                    href={selectedApp.resumePath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700"
                  >
                    Download Resume
                  </a>
                )}
                {selectedApp.additionalDocsPath && (
                  <a
                    href={selectedApp.additionalDocsPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-gray-700 text-white rounded-lg text-xs font-semibold hover:bg-gray-800"
                  >
                    Download Additional Documents
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
