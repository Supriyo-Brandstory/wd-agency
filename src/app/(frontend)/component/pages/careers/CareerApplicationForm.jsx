"use client";

import React, { useState, useRef } from "react";
import styles from "./CareerApplicationForm.module.css";

const PHONE_COUNTRIES = [
  { code: "IN", dial: "+91", label: "IN +91" },
  { code: "AE", dial: "+971", label: "AE +971" },
  { code: "US", dial: "+1", label: "US +1" },
  { code: "GB", dial: "+44", label: "GB +44" },
  { code: "SA", dial: "+966", label: "SA +966" },
  { code: "QA", dial: "+974", label: "QA +974" },
  { code: "OM", dial: "+968", label: "OM +968" },
  { code: "KW", dial: "+965", label: "KW +965" },
  { code: "BH", dial: "+973", label: "BH +973" },
  { code: "SG", dial: "+65", label: "SG +65" },
  { code: "AU", dial: "+61", label: "AU +61" },
  { code: "CA", dial: "+1", label: "CA +1" },
  { code: "DE", dial: "+49", label: "DE +49" },
  { code: "PK", dial: "+92", label: "PK +92" },
  { code: "BD", dial: "+880", label: "BD +880" },
  { code: "PH", dial: "+63", label: "PH +63" },
  { code: "EG", dial: "+20", label: "EG +20" },
];

const NATIONALITIES = [
  { code: "IN", name: "India" },
  { code: "AE", name: "United Arab Emirates" },
  { code: "US", name: "United States" },
  { code: "GB", name: "United Kingdom" },
  { code: "SA", name: "Saudi Arabia" },
  { code: "QA", name: "Qatar" },
  { code: "OM", name: "Oman" },
  { code: "KW", name: "Kuwait" },
  { code: "BH", name: "Bahrain" },
  { code: "SG", name: "Singapore" },
  { code: "AU", name: "Australia" },
  { code: "CA", name: "Canada" },
  { code: "DE", name: "Germany" },
  { code: "FR", name: "France" },
  { code: "NL", name: "Netherlands" },
  { code: "PK", name: "Pakistan" },
  { code: "BD", name: "Bangladesh" },
  { code: "LK", name: "Sri Lanka" },
  { code: "NP", name: "Nepal" },
  { code: "PH", name: "Philippines" },
  { code: "EG", name: "Egypt" },
  { code: "JO", name: "Jordan" },
  { code: "LB", name: "Lebanon" },
  { code: "ZA", name: "South Africa" },
  { code: "NG", name: "Nigeria" },
  { code: "KE", name: "Kenya" },
  { code: "MY", name: "Malaysia" },
  { code: "ID", name: "Indonesia" },
  { code: "JP", name: "Japan" },
  { code: "KR", name: "South Korea" },
  { code: "CN", name: "China" },
  { code: "BR", name: "Brazil" },
  { code: "MX", name: "Mexico" },
  { code: "IT", name: "Italy" },
  { code: "ES", name: "Spain" },
  { code: "IE", name: "Ireland" },
  { code: "NZ", name: "New Zealand" },
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export default function CareerApplicationForm({ jobId = null, jobTitle = "" }) {
  const formRef = useRef(null);

  const [fullName, setFullName] = useState("");
  const [phoneCountryCode, setPhoneCountryCode] = useState("IN");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [gender, setGender] = useState("");
  const [nationalityCode, setNationalityCode] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [additionalDocsFile, setAdditionalDocsFile] = useState(null);
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [experienceYears, setExperienceYears] = useState("");
  const [experienceMonths, setExperienceMonths] = useState("");
  const [currentSalary, setCurrentSalary] = useState("");
  const [expectedSalary, setExpectedSalary] = useState("");
  const [availableToJoin, setAvailableToJoin] = useState("");
  const [currentLocation, setCurrentLocation] = useState("");
  const [experienceDetails, setExperienceDetails] = useState("");
  const [educationDetails, setEducationDetails] = useState("");
  const [skills, setSkills] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: "", text: "" });

  const handleFileChange = (e, setter, label) => {
    const file = e.target.files?.[0];
    if (!file) {
      setter(null);
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setStatusMessage({
        type: "error",
        text: `${label} exceeds the 10MB maximum file size limit.`,
      });
      e.target.value = "";
      setter(null);
      return;
    }
    setStatusMessage({ type: "", text: "" });
    setter(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMessage({ type: "", text: "" });

    if (!resumeFile) {
      setStatusMessage({ type: "error", text: "Please upload your Resume (max 10MB)." });
      return;
    }

    setIsSubmitting(true);

    try {
      const selectedPhoneCountry =
        PHONE_COUNTRIES.find((c) => c.code === phoneCountryCode) || PHONE_COUNTRIES[0];
      const selectedNationality = NATIONALITIES.find((c) => c.code === nationalityCode);

      const formData = new FormData();
      formData.append("fullName", fullName);
      formData.append("phoneCountryCode", selectedPhoneCountry.dial);
      formData.append("phoneCountryShortName", selectedPhoneCountry.code);
      formData.append("phoneNumber", phoneNumber);
      formData.append("email", email);
      formData.append("gender", gender);
      if (selectedNationality) {
        formData.append("nationalityCode", selectedNationality.code);
        formData.append("nationalityName", selectedNationality.name);
      }
      formData.append("resume", resumeFile);
      if (additionalDocsFile) {
        formData.append("additionalDocs", additionalDocsFile);
      }
      formData.append("dateOfBirth", dateOfBirth);
      formData.append("experienceYears", experienceYears);
      formData.append("experienceMonths", experienceMonths);
      formData.append("currentSalary", currentSalary);
      formData.append("expectedSalary", expectedSalary);
      formData.append("availableToJoin", availableToJoin);
      formData.append("currentLocation", currentLocation);
      formData.append("experienceDetails", experienceDetails);
      formData.append("educationDetails", educationDetails);
      formData.append("skills", skills);
      formData.append("website_url", honeypot);
      if (jobId) formData.append("jobId", String(jobId));
      if (jobTitle) formData.append("jobTitle", jobTitle);
      formData.append("submittedPageUrl", window.location.pathname);

      const response = await fetch("/api/careers/apply", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setStatusMessage({
          type: "success",
          text: result.message || "Your application has been submitted successfully!",
        });
        setFullName("");
        setPhoneNumber("");
        setEmail("");
        setGender("");
        setNationalityCode("");
        setResumeFile(null);
        setAdditionalDocsFile(null);
        setDateOfBirth("");
        setExperienceYears("");
        setExperienceMonths("");
        setCurrentSalary("");
        setExpectedSalary("");
        setAvailableToJoin("");
        setCurrentLocation("");
        setExperienceDetails("");
        setEducationDetails("");
        setSkills("");
        if (formRef.current) formRef.current.reset();
      } else {
        setStatusMessage({
          type: "error",
          text: result.error || "Something went wrong. Please check your details and try again.",
        });
      }
    } catch (err) {
      console.error("Career submit error:", err);
      setStatusMessage({
        type: "error",
        text: "Network error while submitting application. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.formCard}>
      <div className={styles.formHeader}>
        <h2 className={styles.formTitle}>
          {jobTitle ? `Apply for ${jobTitle}` : "Job Application Form"}
        </h2>
        <p className={styles.formSubtitle}>
          Fill in your details below to apply. Fields marked with * are required.
        </p>
      </div>

      {statusMessage.text && (
        <div
          className={
            statusMessage.type === "success" ? styles.alertSuccess : styles.alertError
          }
          role="alert"
        >
          {statusMessage.text}
        </div>
      )}

      <form ref={formRef} onSubmit={handleSubmit} noValidate={false}>
        {/* Honeypot field */}
        <input
          type="text"
          name="website_url"
          tabIndex={-1}
          autoComplete="off"
          className={styles.honeypot}
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />

        <div className={styles.grid}>
          {/* 1. Full Name * */}
          <div className={styles.fieldGroup}>
            <label className={styles.label}>
              Full Name <span className={styles.required}>*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Enter your full name"
              className={styles.input}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          {/* 2. Mobile Phone * */}
          <div className={styles.fieldGroup}>
            <label className={styles.label}>
              Mobile Phone <span className={styles.required}>*</span>
            </label>
            <div className={styles.phoneRow}>
              <select
                aria-label="Country Phone Code"
                className={styles.phoneCodeSelect}
                value={phoneCountryCode}
                onChange={(e) => setPhoneCountryCode(e.target.value)}
              >
                {PHONE_COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
              <input
                type="tel"
                required
                placeholder="9876543210"
                className={styles.phoneInput}
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
            </div>
          </div>

          {/* 3. Email * */}
          <div className={styles.fieldGroup}>
            <label className={styles.label}>
              Email <span className={styles.required}>*</span>
            </label>
            <input
              type="email"
              required
              placeholder="you@example.com"
              className={styles.input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* 4. Gender * */}
          <div className={styles.fieldGroup}>
            <label className={styles.label}>
              Gender <span className={styles.required}>*</span>
            </label>
            <select
              required
              className={styles.select}
              value={gender}
              onChange={(e) => setGender(e.target.value)}
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>

          {/* 5. Nationality */}
          <div className={`${styles.fieldGroup} ${styles.fullWidth}`}>
            <label className={styles.label}>Nationality</label>
            <select
              className={styles.select}
              value={nationalityCode}
              onChange={(e) => setNationalityCode(e.target.value)}
            >
              <option value="">Select Nationality</option>
              {NATIONALITIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* 6. Resume * */}
          <div className={`${styles.fieldGroup} ${styles.fullWidth}`}>
            <label className={styles.label}>
              Resume <span className={styles.required}>*</span>
              <span className={styles.hint}>(.doc, .pdf, .docx, .rtf, .odt — max 10MB)</span>
            </label>
            <div className={`${styles.fileBox} ${resumeFile ? styles.fileBoxActive : ""}`}>
              <input
                type="file"
                required
                accept=".doc,.pdf,.docx,.rtf,.odt"
                className={styles.fileInputHidden}
                onChange={(e) => handleFileChange(e, setResumeFile, "Resume")}
              />
              <svg
                className={styles.fileIcon}
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              {resumeFile ? (
                <>
                  <span className={styles.fileSelectedName}>{resumeFile.name}</span>
                  <span className={styles.fileSecondaryText}>
                    {(resumeFile.size / (1024 * 1024)).toFixed(2)} MB — Click to replace
                  </span>
                </>
              ) : (
                <>
                  <span className={styles.filePrimaryText}>Click to upload your Resume</span>
                  <span className={styles.fileSecondaryText}>
                    Supported: .doc, .pdf, .docx, .rtf, .odt (Max 10MB)
                  </span>
                </>
              )}
            </div>
          </div>

          {/* 7. Additional Documents */}
          <div className={`${styles.fieldGroup} ${styles.fullWidth}`}>
            <label className={styles.label}>
              Additional Documents
              <span className={styles.hint}>(Portfolio, cover letter, certificates — max 10MB)</span>
            </label>
            <div className={`${styles.fileBox} ${additionalDocsFile ? styles.fileBoxActive : ""}`}>
              <input
                type="file"
                className={styles.fileInputHidden}
                onChange={(e) =>
                  handleFileChange(e, setAdditionalDocsFile, "Additional Documents")
                }
              />
              <svg
                className={styles.fileIcon}
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="12" y1="18" x2="12" y2="12" />
                <line x1="9" y1="15" x2="15" y2="15" />
              </svg>
              {additionalDocsFile ? (
                <>
                  <span className={styles.fileSelectedName}>{additionalDocsFile.name}</span>
                  <span className={styles.fileSecondaryText}>
                    {(additionalDocsFile.size / (1024 * 1024)).toFixed(2)} MB — Click to replace
                  </span>
                </>
              ) : (
                <>
                  <span className={styles.filePrimaryText}>
                    Click to upload Additional Documents (Optional)
                  </span>
                  <span className={styles.fileSecondaryText}>Max 10MB</span>
                </>
              )}
            </div>
          </div>

          {/* 8. Date of Birth */}
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Date of Birth</label>
            <input
              type="date"
              className={styles.input}
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
            />
          </div>

          {/* 9. Experience – Years */}
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Experience – Years</label>
            <input
              type="number"
              min="0"
              max="60"
              placeholder="e.g. 3"
              className={styles.input}
              value={experienceYears}
              onChange={(e) => setExperienceYears(e.target.value)}
            />
          </div>

          {/* 10. Experience – Months */}
          <div className={styles.fieldGroup}>
            <label className={styles.label}>
              Experience – Months <span className={styles.hint}>(0–11)</span>
            </label>
            <input
              type="number"
              min="0"
              max="11"
              placeholder="0–11"
              className={styles.input}
              value={experienceMonths}
              onChange={(e) => setExperienceMonths(e.target.value)}
            />
          </div>

          {/* 11. Current Salary (INR) */}
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Current Salary (INR)</label>
            <input
              type="number"
              min="0"
              placeholder="e.g. 600000"
              className={styles.input}
              value={currentSalary}
              onChange={(e) => setCurrentSalary(e.target.value)}
            />
          </div>

          {/* 12. Expected Salary (INR) */}
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Expected Salary (INR)</label>
            <input
              type="number"
              min="0"
              placeholder="e.g. 900000"
              className={styles.input}
              value={expectedSalary}
              onChange={(e) => setExpectedSalary(e.target.value)}
            />
          </div>

          {/* 13. Available To Join (in days) */}
          <div className={styles.fieldGroup}>
            <label className={styles.label}>Available To Join (in days)</label>
            <input
              type="number"
              min="0"
              placeholder="e.g. 15"
              className={styles.input}
              value={availableToJoin}
              onChange={(e) => setAvailableToJoin(e.target.value)}
            />
          </div>

          {/* 14. Current Location */}
          <div className={`${styles.fieldGroup} ${styles.fullWidth}`}>
            <label className={styles.label}>Current Location</label>
            <input
              type="text"
              placeholder="City, State / Country"
              className={styles.input}
              value={currentLocation}
              onChange={(e) => setCurrentLocation(e.target.value)}
            />
          </div>

          {/* 15. Experience Details */}
          <div className={`${styles.fieldGroup} ${styles.fullWidth}`}>
            <label className={styles.label}>Experience Details</label>
            <textarea
              placeholder="Companies, roles, dates"
              className={styles.textarea}
              value={experienceDetails}
              onChange={(e) => setExperienceDetails(e.target.value)}
            />
          </div>

          {/* 16. Education Details */}
          <div className={`${styles.fieldGroup} ${styles.fullWidth}`}>
            <label className={styles.label}>Education Details</label>
            <textarea
              placeholder="Degree, institution, year"
              className={styles.textarea}
              value={educationDetails}
              onChange={(e) => setEducationDetails(e.target.value)}
            />
          </div>

          {/* 17. Skills */}
          <div className={`${styles.fieldGroup} ${styles.fullWidth}`}>
            <label className={styles.label}>Skills</label>
            <textarea
              placeholder="List your key skills, separated by commas"
              className={styles.textarea}
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
            />
          </div>

          <div className={styles.fullWidth}>
            <button
              type="submit"
              disabled={isSubmitting}
              className={styles.submitBtn}
            >
              {isSubmitting ? "Submitting Application..." : "Submit Application"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
