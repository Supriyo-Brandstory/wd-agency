import fs from "fs/promises";
import path from "path";
import AdmZip from "adm-zip";

const CSV_DIR = path.join(process.cwd(), "storage", "leads");
const CSV_PATH = path.join(CSV_DIR, "all_leads.csv");

export const LEAD_CSV_HEADERS = [
  "Lead Type",
  "Name",
  "Email",
  "Phone",
  "Company / Position",
  "Services / Experience",
  "Budget / Nationality",
  "Message / Details",
  "Page URL",
  "Monday CRM Status",
  "Monday CRM Item ID",
  "Submitted At",
];

let writeLock = Promise.resolve();

function escapeCsvCell(value) {
  const str = value === null || value === undefined ? "" : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatCsvRow(cells) {
  return cells.map(escapeCsvCell).join(",") + "\r\n";
}

function parseCsv(content) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < content.length; i++) {
    const ch = content[i];
    const next = content[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(cell);
        cell = "";
      } else if (ch === "\r" && next === "\n") {
        row.push(cell);
        rows.push(row);
        row = [];
        cell = "";
        i++;
      } else if (ch === "\n" || ch === "\r") {
        row.push(cell);
        rows.push(row);
        row = [];
        cell = "";
      } else {
        cell += ch;
      }
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows;
}

function rowArrayToObject(cells) {
  return {
    leadType: cells[0] || "",
    name: cells[1] || "",
    email: cells[2] || "",
    phone: cells[3] || "",
    companyOrPosition: cells[4] || "",
    servicesOrExperience: cells[5] || "",
    budgetOrNationality: cells[6] || "",
    messageOrDetails: cells[7] || "",
    pageUrl: cells[8] || "",
    mondayStatus: cells[9] || "",
    mondayItemId: cells[10] || "",
    submittedAt: cells[11] || "",
  };
}

function objectToRowArray(obj) {
  return [
    obj.leadType || "",
    obj.name || "",
    obj.email || "",
    obj.phone || "",
    obj.companyOrPosition || "",
    obj.servicesOrExperience || "",
    obj.budgetOrNationality || "",
    obj.messageOrDetails || "",
    obj.pageUrl || "",
    obj.mondayStatus || "",
    obj.mondayItemId || "",
    obj.submittedAt || "",
  ];
}

function escapeXml(value) {
  const cleaned = String(value === null || value === undefined ? "" : value).replace(
    /[\x00-\x08\x0B\x0C\x0E-\x1F]/g,
    ""
  );
  return cleaned
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function colIndexToLetter(index) {
  let col = "";
  let n = index + 1;
  while (n > 0) {
    const rem = (n - 1) % 26;
    col = String.fromCharCode(65 + rem) + col;
    n = Math.floor((n - 1) / 26);
  }
  return col;
}

function buildWorksheetXml(headers, rows) {
  const allRows = [headers, ...rows];
  const lastCol = colIndexToLetter(headers.length - 1);
  const lastRow = Math.max(allRows.length, 1);

  const rowsXml = allRows
    .map((cells, rIdx) => {
      const rowNum = rIdx + 1;
      const styleAttr = rIdx === 0 ? ' s="1"' : "";
      const cellsXml = cells
        .map((val, cIdx) => {
          const ref = `${colIndexToLetter(cIdx)}${rowNum}`;
          return `<c r="${ref}" t="inlineStr"${styleAttr}><is><t xml:space="preserve">${escapeXml(
            val
          )}</t></is></c>`;
        })
        .join("");
      return `<row r="${rowNum}">${cellsXml}</row>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <dimension ref="A1:${lastCol}${lastRow}"/>
  <sheetViews>
    <sheetView workbookViewId="0">
      <pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>
    </sheetView>
  </sheetViews>
  <sheetFormatPr defaultRowHeight="18"/>
  <sheetData>${rowsXml}</sheetData>
</worksheet>`;
}

export const LeadCsvService = {
  csvPath: CSV_PATH,

  /**
   * Append a Contact or Career lead row to storage/leads/all_leads.csv.
   */
  async appendLead(lead) {
    const run = async () => {
      await fs.mkdir(CSV_DIR, { recursive: true });

      let needsHeader = false;
      try {
        const stat = await fs.stat(CSV_PATH);
        if (stat.size === 0) needsHeader = true;
      } catch {
        needsHeader = true;
      }

      let payload = "";
      if (needsHeader) {
        payload += formatCsvRow(LEAD_CSV_HEADERS);
      }

      const rowCells = objectToRowArray({
        leadType: lead.leadType || "Contact Us",
        name: lead.name || "",
        email: lead.email || "",
        phone: lead.phone || "",
        companyOrPosition: lead.companyOrPosition || "",
        servicesOrExperience: lead.servicesOrExperience || "",
        budgetOrNationality: lead.budgetOrNationality || "",
        messageOrDetails: lead.messageOrDetails || "",
        pageUrl: lead.pageUrl || "",
        mondayStatus: lead.mondayItemId ? "Synced" : lead.mondayStatus || "Not Synced",
        mondayItemId: lead.mondayItemId || "",
        submittedAt: lead.submittedAt || new Date().toISOString(),
      });

      payload += formatCsvRow(rowCells);
      await fs.appendFile(CSV_PATH, payload, "utf8");
    };

    writeLock = writeLock.then(run, run);
    return writeLock;
  },

  /**
   * Read all leads from storage/leads/all_leads.csv grouped into contact, career, and all (newest first).
   */
  async readGrouped() {
    try {
      const content = await fs.readFile(CSV_PATH, "utf8");
      const parsed = parseCsv(content);
      if (parsed.length <= 1) {
        return { contact: [], career: [], all: [] };
      }

      const dataRows = parsed.slice(1).filter((r) => r.some((c) => c.trim() !== ""));
      const all = dataRows.map(rowArrayToObject).reverse();
      const contact = all.filter((r) => r.leadType.toLowerCase().includes("contact"));
      const career = all.filter((r) => r.leadType.toLowerCase().includes("career"));

      return { contact, career, all };
    } catch (err) {
      if (err.code === "ENOENT") {
        return { contact: [], career: [], all: [] };
      }
      throw err;
    }
  },

  /**
   * Generate CSV content for 'contact', 'career', or 'all'.
   */
  async generateCsv(type = "all") {
    const grouped = await this.readGrouped();
    const list =
      type === "contact" ? grouped.contact : type === "career" ? grouped.career : grouped.all;

    const lines = [formatCsvRow(LEAD_CSV_HEADERS)];
    for (const item of list) {
      lines.push(formatCsvRow(objectToRowArray(item)));
    }
    return lines.join("");
  },

  /**
   * Generate a multi-tab .xlsx workbook Buffer with Sheet 1: 'Contact Us' and Sheet 2: 'Career'.
   */
  async generateTabbedXlsx() {
    const grouped = await this.readGrouped();
    const contactRows = grouped.contact.map(objectToRowArray);
    const careerRows = grouped.career.map(objectToRowArray);

    const zip = new AdmZip();

    zip.addFile(
      "[Content_Types].xml",
      Buffer.from(
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`,
        "utf8"
      )
    );

    zip.addFile(
      "_rels/.rels",
      Buffer.from(
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`,
        "utf8"
      )
    );

    zip.addFile(
      "xl/workbook.xml",
      Buffer.from(
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Contact Us" sheetId="1" r:id="rId1"/>
    <sheet name="Career" sheetId="2" r:id="rId2"/>
  </sheets>
</workbook>`,
        "utf8"
      )
    );

    zip.addFile(
      "xl/_rels/workbook.xml.rels",
      Buffer.from(
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`,
        "utf8"
      )
    );

    zip.addFile(
      "xl/styles.xml",
      Buffer.from(
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="11"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
  </fonts>
  <fills count="3">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF1E293B"/></patternFill></fill>
  </fills>
  <borders count="1">
    <border><left/><right/><top/><bottom/><diagonal/></border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="2">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>
  </cellXfs>
</styleSheet>`,
        "utf8"
      )
    );

    zip.addFile(
      "xl/worksheets/sheet1.xml",
      Buffer.from(buildWorksheetXml(LEAD_CSV_HEADERS, contactRows), "utf8")
    );
    zip.addFile(
      "xl/worksheets/sheet2.xml",
      Buffer.from(buildWorksheetXml(LEAD_CSV_HEADERS, careerRows), "utf8")
    );

    return zip.toBuffer();
  },
};
