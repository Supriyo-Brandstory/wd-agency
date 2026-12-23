"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const TABS = [
  { key: "contact", label: "Contact Us" },
  { key: "career", label: "Career" },
  { key: "all", label: "All Leads" },
];

export default function EnquiriesExportCsvPage() {
  const [activeTab, setActiveTab] = useState("contact");
  const [grouped, setGrouped] = useState({ contact: [], career: [], all: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch("/api/admin/enquiries-export-csv", {
          cache: "no-store",
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Failed to load leads");
        }
        if (active) {
          setGrouped({
            contact: data.contact || [],
            career: data.career || [],
            all: data.all || [],
          });
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const rows = grouped[activeTab] || [];

  return (
    <div className="p-6 bg-gray-100 min-h-screen min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Leads Sheet</h1>
          <p className="text-sm text-gray-500 mt-1">
            Combined Contact &amp; Career leads from{" "}
            <code className="bg-gray-200 px-1.5 py-0.5 rounded text-xs">
              storage/leads/all_leads.csv
            </code>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/dashboard/enquiry"
            className="bg-gray-700 hover:bg-gray-800 text-white px-4 py-2 rounded-md text-sm font-medium"
          >
            Back to Enquiries
          </Link>
          <a
            href={`/api/admin/enquiries-export-csv?download=csv&type=${activeTab}`}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
          >
            Download {TABS.find((t) => t.key === activeTab)?.label} CSV
          </a>
          <a
            href="/api/admin/enquiries-export-csv?download=xlsx"
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-md text-sm font-medium"
          >
            Download Excel (.xlsx)
          </a>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-300 mb-4 gap-2">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          const count = (grouped[tab.key] || []).length;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2.5 text-sm font-medium rounded-t-md border-b-2 transition-colors ${
                isActive
                  ? "border-indigo-600 text-indigo-700 bg-white"
                  : "border-transparent text-gray-600 hover:text-gray-800 hover:bg-gray-200"
              }`}
            >
              {tab.label}
              <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-gray-200 text-gray-700">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="mb-4 p-3 rounded bg-red-100 text-red-700 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white p-6 rounded-lg shadow text-gray-600 text-sm">
          Loading leads sheet...
        </div>
      ) : rows.length === 0 ? (
        <div className="bg-white p-6 rounded-lg shadow text-gray-600 text-sm">
          No leads recorded in this tab yet.
        </div>
      ) : (
        <div className="bg-white shadow rounded-lg min-w-0 overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-xs">
            <thead className="bg-gray-50">
              <tr>
                {[
                  "Type",
                  "Name",
                  "Email",
                  "Phone",
                  "Company / Position",
                  "Services / Experience",
                  "Budget / Nationality",
                  "Message / Details",
                  "Page URL",
                  "Monday CRM",
                  "Submitted At",
                ].map((header) => (
                  <th
                    key={header}
                    className="px-3 py-2.5 text-left font-semibold text-gray-600 uppercase tracking-wider whitespace-nowrap"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {rows.map((row, idx) => {
                const isSynced =
                  row.mondayStatus === "Synced" || Boolean(row.mondayItemId);
                return (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="px-3 py-2.5 whitespace-nowrap font-medium text-gray-800">
                      {row.leadType}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-gray-800">
                      {row.name}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-gray-700">
                      {row.email}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-gray-700">
                      {row.phone}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-gray-700">
                      {row.companyOrPosition || "—"}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-gray-700">
                      {row.servicesOrExperience || "—"}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-gray-700">
                      {row.budgetOrNationality || "—"}
                    </td>
                    <td
                      className="px-3 py-2.5 text-gray-700 max-w-[260px] truncate"
                      title={row.messageOrDetails}
                    >
                      {row.messageOrDetails || "—"}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      {row.pageUrl ? (
                        <a
                          href={row.pageUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline max-w-[160px] truncate inline-block align-middle"
                          title={row.pageUrl}
                        >
                          {row.pageUrl}
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      {isSynced ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-100 text-emerald-800">
                          Synced{row.mondayItemId ? ` #${row.mondayItemId}` : ""}
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-100 text-amber-800">
                          Not Synced
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-gray-500">
                      {row.submittedAt
                        ? new Date(row.submittedAt).toLocaleString()
                        : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
