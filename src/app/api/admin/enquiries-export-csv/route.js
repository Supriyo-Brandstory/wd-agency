import { NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/auth";
import { LeadCsvService } from "@/lib/lead_csv_service";

export async function GET(request) {
  try {
    await verifyAdmin();
  } catch {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const download = searchParams.get("download");

    if (download === "xlsx") {
      const buffer = await LeadCsvService.generateTabbedXlsx();
      return new NextResponse(buffer, {
        status: 200,
        headers: {
          "Content-Type":
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "Content-Disposition": 'attachment; filename="all_leads.xlsx"',
          "Cache-Control": "no-store",
        },
      });
    }

    if (download === "csv") {
      const rawType = (searchParams.get("type") || "all").toLowerCase();
      const type = rawType === "contact" || rawType === "career" ? rawType : "all";
      const csv = await LeadCsvService.generateCsv(type);
      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="leads-${type}.csv"`,
          "Cache-Control": "no-store",
        },
      });
    }

    const grouped = await LeadCsvService.readGrouped();
    return NextResponse.json({ success: true, ...grouped });
  } catch (error) {
    console.error("Leads export error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to read or export leads." },
      { status: 500 }
    );
  }
}
