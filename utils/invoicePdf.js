// These are invoice calendar dates. Parsing a date-only value in the viewer's
// time zone can move it a day earlier.
export function invoiceDate(value) {
    return String(value ?? "").match(/^\d{4}-\d{2}-\d{2}(?=$|T| )/)?.[0] ?? "";
}

const decimal = new Intl.NumberFormat("en-US", { useGrouping: false, maximumSignificantDigits: 21 });
const text = value => typeof value === "number" ? decimal.format(value) : String(value ?? "");

// Accept the document so that jsPDF stays out of the initial page load.
export function writeInvoicePdf(doc, invoice) {
    const items = Array.isArray(invoice.items) ? invoice.items : [];
    const currency = text(invoice.currency).trim().toUpperCase();
    const money = value => value == null || value === "" ? "" : [text(value), currency].join(" ").trim();
    const hasTax = items.some(item => item.tax != null && item.tax !== "");
    const headers = hasTax ? ["Quantity", "Item Name", "Rate", "Tax", "Amount"] : ["Quantity", "Item Name", "Rate", "Amount"];
    const widths = hasTax ? [24, 61, 39, 21, 41] : [24, 82, 39, 41];
    const margin = 12, lineHeight = 5;
    const bottom = doc.internal.pageSize.getHeight() - margin;
    let y = 20;

    function tableHeader() {
        doc.setFont("helvetica", "bold");
        let x = margin;
        headers.forEach((label, i) => {
            doc.text(label, x, y);
            x += widths[i];
        });
        doc.line(margin, y + 2, margin + 186, y + 2);
        doc.setFont("helvetica", "normal");
        y += 8;
    }

    function nextPage(table) {
        doc.addPage();
        y = margin + 4;
        if (table) tableHeader();
    }

    // Keep ordinary rows together. Even a single description can exceed a page.
    function row(values, sizes, table = false) {
        const cells = values.map((v, i) => doc.splitTextToSize(text(v), sizes[i] - 3));
        const lines = Math.max(...cells.map(cell => cell.length));
        if (y + (lines - 1) * lineHeight > bottom && y > margin + 12) nextPage(table);
        for (let line = 0; line < lines; line++) {
            if (y > bottom) nextPage(table);
            let x = margin;
            cells.forEach((cell, i) => {
                if (cell[line]) doc.text(cell[line], x, y);
                x += sizes[i];
            });
            y += lineHeight;
        }
        y += 2;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("Invoice", margin, y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    y += 13;
    const field = (label, value) => row([label, value], [40, 146]);
    field("Invoice Number:", invoice.number);
    field("Issue Date:", invoiceDate(invoice.issue_date) || "-");
    const due = invoiceDate(invoice.due_date);
    if (due) field("Due Date:", due);
    field("From:", invoice.from_email ?? invoice.from);
    field("To:", invoice.to_email ?? invoice.to);
    field("Wallet Address:", invoice.wallet_address);
    field("Total Amount:", money(invoice.total));

    y += 6;
    if (y + 8 > bottom) nextPage(false);
    tableHeader();
    for (const item of items) {
        const values = [item.quantity, item.name, money(item.rate)];
        if (hasTax) values.push(item.tax == null || item.tax === "" ? "" : text(item.tax) + "%");
        values.push(money(item.amount));
        row(values, widths, true);
    }
    y += 5;
    if (y > bottom) nextPage(false);
    doc.setTextColor(100);
    doc.text("Thank you for your business!", margin, y);
}
