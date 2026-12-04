import { calculateInvoiceTotals, formatCurrency, formatDate } from "./calculations";
import type { BusinessSettings, Customer, Invoice } from "./types";

function escapePdfText(text: string): string {
  // Strip non-ASCII chars gracefully so standard WinAnsi PDF Helvetica stays valid
  const ascii = text.replace(/[^\x20-\x7E]/g, "-");
  return ascii.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function truncateText(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  return `${text.slice(0, Math.max(0, maxChars - 3))}...`;
}

/**
 * Generates a standard single-page PDF 1.4 binary (US Letter 612x792pt)
 * using built-in Type1 Helvetica fonts so it requires zero external packages
 * and opens cleanly in Chrome, Edge, Preview, and Adobe Acrobat.
 */
export function buildInvoicePdfBlob(
  invoice: Invoice,
  customer: Customer | undefined,
  settings: BusinessSettings
): Blob {
  const totals = calculateInvoiceTotals(invoice);
  const commands: string[] = [];

  const drawText = (
    x: number,
    y: number,
    text: string,
    size = 10,
    font: "F1" | "F2" = "F1",
    rgb: [number, number, number] = [0.09, 0.11, 0.14]
  ) => {
    commands.push(
      `BT /${font} ${size} Tf ${rgb[0]} ${rgb[1]} ${rgb[2]} rg 1 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)} Tm (${escapePdfText(text)}) Tj ET`
    );
  };

  const drawRightText = (
    rightX: number,
    y: number,
    text: string,
    size = 10,
    font: "F1" | "F2" = "F1",
    rgb: [number, number, number] = [0.09, 0.11, 0.14]
  ) => {
    // Approximate Helvetica char width ~0.52 * size
    const estWidth = text.length * size * 0.51;
    drawText(rightX - estWidth, y, text, size, font, rgb);
  };

  const drawLine = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    width = 0.75,
    rgb: [number, number, number] = [0.89, 0.91, 0.94]
  ) => {
    commands.push(
      `${width} w ${rgb[0]} ${rgb[1]} ${rgb[2]} RG ${x1.toFixed(1)} ${y1.toFixed(1)} m ${x2.toFixed(1)} ${y2.toFixed(1)} l S`
    );
  };

  const drawRect = (
    x: number,
    y: number,
    w: number,
    h: number,
    rgb: [number, number, number]
  ) => {
    commands.push(
      `${rgb[0]} ${rgb[1]} ${rgb[2]} rg ${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re f`
    );
  };

  // Top dark accent bar
  drawRect(0, 774, 612, 18, [0.07, 0.08, 0.09]);

  // Company Header
  drawText(48, 732, settings.companyName, 16, "F2", [0.07, 0.08, 0.09]);
  drawText(48, 715, settings.companyEmail, 9.5, "F1", [0.42, 0.45, 0.5]);
  drawText(
    48,
    701,
    truncateText(settings.companyAddress, 62),
    9.5,
    "F1",
    [0.42, 0.45, 0.5]
  );

  // Invoice Title & Status on right
  drawRightText(564, 732, "INVOICE", 20, "F2", [0.09, 0.46, 0.98]);
  drawRightText(564, 714, invoice.invoiceNumber, 11, "F2", [0.09, 0.11, 0.14]);
  drawRightText(
    564,
    698,
    `Status: ${invoice.status.toUpperCase()}`,
    9.5,
    "F2",
    invoice.status === "paid"
      ? [0.08, 0.5, 0.24]
      : invoice.status === "overdue"
        ? [0.86, 0.15, 0.15]
        : [0.35, 0.38, 0.45]
  );

  drawLine(48, 680, 564, 680, 1);

  // Bill To & Invoice Metadata
  drawText(48, 656, "BILL TO", 8.5, "F2", [0.42, 0.45, 0.5]);
  drawText(48, 640, customer?.name ?? "Customer", 11.5, "F2");
  drawText(48, 625, customer?.contactName ?? "", 9.5, "F1", [0.32, 0.35, 0.4]);
  drawText(48, 611, customer?.email ?? "", 9.5, "F1", [0.32, 0.35, 0.4]);
  if (customer) {
    drawText(48, 597, truncateText(customer.address.line1, 48), 9.5, "F1", [0.32, 0.35, 0.4]);
    drawText(
      48,
      583,
      `${customer.address.city}, ${customer.address.state} ${customer.address.postalCode}`,
      9.5,
      "F1",
      [0.32, 0.35, 0.4]
    );
  }

  drawText(370, 656, "INVOICE DETAILS", 8.5, "F2", [0.42, 0.45, 0.5]);
  drawText(370, 638, "Issue Date:", 9.5, "F1", [0.42, 0.45, 0.5]);
  drawRightText(564, 638, formatDate(invoice.issueDate), 9.5, "F2");
  drawText(370, 622, "Due Date:", 9.5, "F1", [0.42, 0.45, 0.5]);
  drawRightText(564, 622, formatDate(invoice.dueDate), 9.5, "F2");
  drawText(370, 606, "Currency:", 9.5, "F1", [0.42, 0.45, 0.5]);
  drawRightText(564, 606, invoice.currency, 9.5, "F2");

  // Line items table header
  let y = 542;
  drawRect(48, y - 6, 516, 22, [0.96, 0.97, 0.98]);
  drawText(56, y + 1, "DESCRIPTION", 8.5, "F2", [0.38, 0.42, 0.48]);
  drawRightText(380, y + 1, "QTY", 8.5, "F2", [0.38, 0.42, 0.48]);
  drawRightText(468, y + 1, "UNIT PRICE", 8.5, "F2", [0.38, 0.42, 0.48]);
  drawRightText(556, y + 1, "AMOUNT", 8.5, "F2", [0.38, 0.42, 0.48]);

  y -= 26;
  const maxItems = Math.min(invoice.lineItems.length, 14);
  for (let i = 0; i < maxItems; i += 1) {
    const item = invoice.lineItems[i];
    const lineAmount = item.quantity * item.unitPrice;
    drawText(56, y, truncateText(item.description, 52), 9.5, "F1");
    drawRightText(380, y, String(item.quantity), 9.5, "F1");
    drawRightText(468, y, formatCurrency(item.unitPrice), 9.5, "F1");
    drawRightText(556, y, formatCurrency(lineAmount), 9.5, "F2");
    drawLine(48, y - 9, 564, y - 9, 0.5, [0.92, 0.93, 0.95]);
    y -= 24;
  }

  // Totals block
  y -= 10;
  drawText(360, y, "Subtotal", 10, "F1", [0.42, 0.45, 0.5]);
  drawRightText(556, y, formatCurrency(totals.subtotal), 10, "F1");
  y -= 18;

  if (totals.discountAmount > 0) {
    const discLabel =
      invoice.discountType === "percent"
        ? `Discount (${invoice.discountValue}%)`
        : "Discount";
    drawText(360, y, discLabel, 10, "F1", [0.42, 0.45, 0.5]);
    drawRightText(556, y, `-${formatCurrency(totals.discountAmount)}`, 10, "F1", [0.08, 0.5, 0.24]);
    y -= 18;
  }

  drawText(360, y, `Tax (${invoice.taxRate}%)`, 10, "F1", [0.42, 0.45, 0.5]);
  drawRightText(556, y, formatCurrency(totals.taxAmount), 10, "F1");
  y -= 14;

  drawLine(355, y, 564, y, 1, [0.82, 0.85, 0.89]);
  y -= 20;
  drawText(360, y, "Total Due", 12, "F2");
  drawRightText(556, y, formatCurrency(totals.total), 12, "F2", [0.09, 0.46, 0.98]);

  // Notes & Footer
  if (invoice.notes) {
    drawText(48, 120, "NOTES", 8.5, "F2", [0.42, 0.45, 0.5]);
    drawText(48, 105, truncateText(invoice.notes, 90), 9.5, "F1", [0.32, 0.35, 0.4]);
  }
  drawLine(48, 64, 564, 64, 0.75);
  drawText(
    48,
    46,
    `${settings.companyName}  •  Generated from Received Billing Platform`,
    8.5,
    "F1",
    [0.5, 0.53, 0.58]
  );

  const streamContent = commands.join("\n");

  const objects: string[] = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n",
    "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n",
    `6 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return new Blob([pdf], { type: "application/pdf" });
}

export function downloadInvoicePdf(
  invoice: Invoice,
  customer: Customer | undefined,
  settings: BusinessSettings
) {
  const blob = buildInvoicePdfBlob(invoice, customer, settings);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${invoice.invoiceNumber}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
