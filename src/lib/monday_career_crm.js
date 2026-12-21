const VALID_GENDERS = new Set(["Male", "Female", "Other", "Prefer not to say"]);

async function uploadFileToMondayColumn({ apiToken, itemId, columnId, file }) {
  if (!file || !file.buffer || !file.name) return null;

  const form = new FormData();
  const query = `mutation ($file: File!) { add_file_to_column (item_id: ${itemId}, column_id: "${columnId}", file: $file) { id } }`;
  form.append("query", query);
  const blob = new Blob([file.buffer], {
    type: file.type || "application/octet-stream",
  });
  form.append("variables[file]", blob, file.name);

  const response = await fetch("https://api.monday.com/v2/file", {
    method: "POST",
    headers: {
      Authorization: apiToken,
      "API-Version": "2024-10",
    },
    body: form,
  });

  const text = await response.text();
  try {
    const json = JSON.parse(text);
    if (json.errors) {
      console.error(`Monday file upload error (${columnId}):`, JSON.stringify(json.errors));
      return null;
    }
    return json?.data?.add_file_to_column?.id || null;
  } catch (err) {
    console.error(`Invalid JSON from Monday file upload (${columnId}):`, text);
    return null;
  }
}

export async function sendCareerToMondayCRM(data, files = {}) {
  try {
    const apiToken = process.env.MONDAY_API_KEY;
    if (!apiToken) {
      console.error("MONDAY_API_KEY is not defined in environment variables");
      return { success: false, error: "MONDAY_API_KEY missing" };
    }

    const boardId = process.env.MONDAY_CAREER_BOARD_ID || "5033026679";
    const groupId = process.env.MONDAY_CAREER_GROUP_ID || "topics";

    const columnValues = {};

    if (data.mobilePhone && data.mobilePhone.trim()) {
      columnValues.phone_mm9xppjj = {
        phone: data.mobilePhone.trim(),
        ...(data.phoneCountryShortName
          ? { countryShortName: data.phoneCountryShortName.toUpperCase() }
          : {}),
      };
    }

    if (data.email && data.email.trim()) {
      columnValues.email_mm9x1ww7 = {
        email: data.email.trim(),
        text: data.email.trim(),
      };
    }

    if (data.gender && VALID_GENDERS.has(data.gender)) {
      columnValues.dropdown_mm9x48sr = {
        labels: [data.gender],
      };
    }

    if (data.nationalityCode && data.nationalityName) {
      columnValues.country_mm9xyw0g = {
        countryCode: data.nationalityCode.toUpperCase(),
        countryName: data.nationalityName,
      };
    }

    if (data.dateOfBirth && /^\d{4}-\d{2}-\d{2}$/.test(data.dateOfBirth)) {
      columnValues.date_mm9xxqht = {
        date: data.dateOfBirth,
      };
    }

    if (data.experienceYears !== undefined && data.experienceYears !== null && data.experienceYears !== "") {
      columnValues.numeric_mm9xm3tg = String(data.experienceYears);
    }

    if (data.experienceMonths !== undefined && data.experienceMonths !== null && data.experienceMonths !== "") {
      columnValues.numeric_mm9xhxr9 = String(data.experienceMonths);
    }

    if (data.currentSalary !== undefined && data.currentSalary !== null && String(data.currentSalary).trim() !== "") {
      columnValues.numeric_mm9x1xqh = String(data.currentSalary).trim();
    }

    if (data.expectedSalary !== undefined && data.expectedSalary !== null && String(data.expectedSalary).trim() !== "") {
      columnValues.numeric_mm9x7ntz = String(data.expectedSalary).trim();
    }

    if (data.availableToJoin !== undefined && data.availableToJoin !== null && data.availableToJoin !== "") {
      columnValues.numeric_mm9xt2hn = String(data.availableToJoin);
    }

    if (data.currentLocation && data.currentLocation.trim()) {
      columnValues.text_mm9x8b5b = data.currentLocation.trim();
    }

    const expLines = [];
    if (data.jobTitle && data.jobTitle.trim()) {
      expLines.push(`Applied Role: ${data.jobTitle.trim()}`);
    }
    if (data.experienceDetails && data.experienceDetails.trim()) {
      expLines.push(data.experienceDetails.trim());
    }
    if (expLines.length > 0) {
      columnValues.long_text_mm9x2bmr = {
        text: expLines.join("\n\n"),
      };
    }

    if (data.educationDetails && data.educationDetails.trim()) {
      columnValues.long_text_mm9x6nfq = {
        text: data.educationDetails.trim(),
      };
    }

    if (data.skills && data.skills.trim()) {
      columnValues.long_text_mm9x3nyx = {
        text: data.skills.trim(),
      };
    }

    // Default Status to "New"
    columnValues.color_mm9x62a3 = {
      label: "New",
    };

    const fullName = (data.fullName || "").trim() || "Candidate";
    const itemName = data.jobTitle ? `${fullName} — ${data.jobTitle}` : fullName;

    const query = `
      mutation CreateCareerApplication($boardId: ID!, $groupId: String!, $itemName: String!, $columnValues: JSON!) {
        create_item(
          board_id: $boardId,
          group_id: $groupId,
          item_name: $itemName,
          column_values: $columnValues
        ) {
          id
        }
      }
    `;

    const response = await fetch("https://api.monday.com/v2", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: apiToken,
        "API-Version": "2024-10",
      },
      body: JSON.stringify({
        query,
        variables: {
          boardId,
          groupId,
          itemName,
          columnValues: JSON.stringify(columnValues),
        },
      }),
    });

    const responseText = await response.text();
    let result;
    try {
      result = JSON.parse(responseText);
    } catch (e) {
      console.error("Invalid response from Monday API:", responseText);
      return { success: false, error: "Invalid JSON response from Monday API" };
    }

    if (result.errors) {
      console.error("Monday Career CRM API Errors:", JSON.stringify(result.errors, null, 2));
      return { success: false, error: result.errors[0]?.message || "Monday API error" };
    }

    const itemId = result?.data?.create_item?.id;
    if (!itemId) {
      return { success: false, error: "Failed to create item in Monday CRM" };
    }

    // Upload Resume (file_mm9xm9bt) and Additional Documents (file_mm9xpfbr)
    if (files.resume) {
      await uploadFileToMondayColumn({
        apiToken,
        itemId,
        columnId: "file_mm9xm9bt",
        file: files.resume,
      });
    }

    if (files.additionalDocs) {
      await uploadFileToMondayColumn({
        apiToken,
        itemId,
        columnId: "file_mm9xpfbr",
        file: files.additionalDocs,
      });
    }

    return { success: true, itemId: String(itemId) };
  } catch (error) {
    console.error("Monday Career CRM Catch Error:", error);
    return { success: false, error: error.message };
  }
}
