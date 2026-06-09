import jsPDF from "jspdf";
import "jspdf-autotable";

interface ReportData {
  title: string;
  companyName: string;
  propertyName: string;
  dateRange: { start: Date; end: Date };
  generatedDate: Date;
  data: any;
}

export async function generateShiftReport(report: ReportData): Promise<Blob> {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let yPosition = 20;

  // Header
  doc.setFontSize(20);
  doc.text(report.title, pageWidth / 2, yPosition, { align: "center" });
  yPosition += 15;

  // Company and property info
  doc.setFontSize(10);
  doc.text(`Company: ${report.companyName}`, 20, yPosition);
  yPosition += 7;
  doc.text(`Property: ${report.propertyName}`, 20, yPosition);
  yPosition += 7;
  doc.text(
    `Period: ${report.dateRange.start.toLocaleDateString()} - ${report.dateRange.end.toLocaleDateString()}`,
    20,
    yPosition
  );
  yPosition += 7;
  doc.text(`Generated: ${report.generatedDate.toLocaleString()}`, 20, yPosition);
  yPosition += 15;

  // Summary section
  if (report.data.summary) {
    doc.setFontSize(12);
    doc.text("Summary", 20, yPosition);
    yPosition += 8;

    doc.setFontSize(10);
    const summary = report.data.summary;
    doc.text(`Total Shifts: ${summary.totalShifts || 0}`, 25, yPosition);
    yPosition += 6;
    doc.text(`Completed: ${summary.completedShifts || 0}`, 25, yPosition);
    yPosition += 6;
    doc.text(`Total Scans: ${summary.totalScans || 0}`, 25, yPosition);
    yPosition += 6;
    doc.text(`On-Time Scans: ${summary.onTimeScans || 0}`, 25, yPosition);
    yPosition += 6;
    doc.text(`Late Scans: ${summary.lateScans || 0}`, 25, yPosition);
    yPosition += 15;
  }

  // Guard compliance table
  if (report.data.guards && report.data.guards.length > 0) {
    doc.setFontSize(12);
    doc.text("Guard Compliance", 20, yPosition);
    yPosition += 8;

    const tableData = report.data.guards.map((guard: any) => [
      guard.name || "Unknown",
      guard.shift || "N/A",
      guard.scans || 0,
      guard.required || 0,
      `${guard.compliance || 0}%`,
      guard.status || "Pending",
    ]);

    (doc as any).autoTable({
      head: [["Guard Name", "Shift", "Scans", "Required", "Compliance", "Status"]],
      body: tableData,
      startY: yPosition,
      margin: { left: 20, right: 20 },
      styles: {
        fontSize: 9,
        cellPadding: 3,
      },
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
        fontStyle: "bold",
      },
    });

    yPosition = (doc as any).lastAutoTable.finalY + 15;
  }

  // Scan details table
  if (report.data.scans && report.data.scans.length > 0) {
    if (yPosition > pageHeight - 50) {
      doc.addPage();
      yPosition = 20;
    }

    doc.setFontSize(12);
    doc.text("Scan Details", 20, yPosition);
    yPosition += 8;

    const scanData = report.data.scans.slice(0, 50).map((scan: any) => [
      scan.guard || "Unknown",
      scan.location || "Unknown",
      scan.time || "N/A",
      scan.status || "Unknown",
      scan.gpsVerified ? "✓" : "✗",
    ]);

    (doc as any).autoTable({
      head: [["Guard", "Location", "Time", "Status", "GPS Verified"]],
      body: scanData,
      startY: yPosition,
      margin: { left: 20, right: 20 },
      styles: {
        fontSize: 8,
        cellPadding: 2,
      },
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
        fontStyle: "bold",
      },
    });
  }

  // Footer
  const totalPages = (doc as any).internal.pages.length - 1;
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.text(
      `Page ${i} of ${totalPages}`,
      pageWidth / 2,
      pageHeight - 10,
      { align: "center" }
    );
  }

  return doc.output("blob");
}

export async function generateComplianceSummary(report: ReportData): Promise<Blob> {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let yPosition = 20;

  // Header
  doc.setFontSize(18);
  doc.text("Compliance Summary Report", pageWidth / 2, yPosition, { align: "center" });
  yPosition += 12;

  // Info
  doc.setFontSize(10);
  doc.text(`Company: ${report.companyName}`, 20, yPosition);
  yPosition += 5;
  doc.text(`Property: ${report.propertyName}`, 20, yPosition);
  yPosition += 5;
  doc.text(
    `Period: ${report.dateRange.start.toLocaleDateString()} - ${report.dateRange.end.toLocaleDateString()}`,
    20,
    yPosition
  );
  yPosition += 12;

  // Compliance metrics
  if (report.data.metrics) {
    doc.setFontSize(12);
    doc.text("Key Metrics", 20, yPosition);
    yPosition += 8;

    const metrics = report.data.metrics;
    doc.setFontSize(10);

    const metricsData = [
      [`Overall Compliance: ${metrics.overallCompliance || 0}%`, ""],
      [`Guards On Schedule: ${metrics.onSchedule || 0}%`, ""],
      [`GPS Verification Rate: ${metrics.gpsVerified || 0}%`, ""],
      [`Average Scans per Guard: ${metrics.avgScans || 0}`, ""],
    ];

    (doc as any).autoTable({
      body: metricsData,
      startY: yPosition,
      margin: { left: 20, right: 20 },
      styles: {
        fontSize: 10,
        cellPadding: 4,
      },
    });

    yPosition = (doc as any).lastAutoTable.finalY + 15;
  }

  // Compliance by guard
  if (report.data.guardCompliance && report.data.guardCompliance.length > 0) {
    doc.setFontSize(12);
    doc.text("Guard Compliance Breakdown", 20, yPosition);
    yPosition += 8;

    const complianceData = report.data.guardCompliance.map((g: any) => [
      g.name || "Unknown",
      `${g.compliance || 0}%`,
      g.status || "Pending",
    ]);

    (doc as any).autoTable({
      head: [["Guard Name", "Compliance %", "Status"]],
      body: complianceData,
      startY: yPosition,
      margin: { left: 20, right: 20 },
      styles: {
        fontSize: 9,
        cellPadding: 3,
      },
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
        fontStyle: "bold",
      },
    });
  }

  return doc.output("blob");
}

export async function downloadPDF(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
