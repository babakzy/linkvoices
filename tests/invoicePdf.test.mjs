import test from "node:test";
import assert from "node:assert/strict";
import { jsPDF } from "jspdf";
import { invoiceDate, writeInvoicePdf } from "../utils/invoicePdf.js";

function render(data) {
    const doc = new jsPDF();
    const entries = [];
    const write = doc.text.bind(doc);
    doc.text = (value, x, y, ...args) => {
        assert.equal(typeof value, "string");
        assert.ok(x >= 10 && x + doc.getTextWidth(value) <= doc.internal.pageSize.getWidth() - 10);
        assert.ok(y >= 10 && y <= doc.internal.pageSize.getHeight() - 10);
        entries.push({ value, x, y, page: doc.getNumberOfPages() });
        return write(value, x, y, ...args);
    };
    writeInvoicePdf(doc, data);
    assert.match(doc.output(), /^%PDF/);
    return entries;
}

test("the invoice date stays on its recorded calendar day", () => {
    assert.equal(invoiceDate("2026-02-07"), "2026-02-07");
    assert.equal(invoiceDate("2026-02-07T23:20:00-07:00"), "2026-02-07");
    assert.equal(invoiceDate(null), "");
});

test("numeric items keep their currency and precision, including zero tax", () => {
    const entries = render({
        number: 15, issue_date: "2026-02-07", due_date: "2026-03-07", currency: "btc", total: 0.00000021,
        items: [{ name: "Plate", quantity: 3, rate: 0.00000007, tax: 0, amount: 0.00000021 }]
    }).map(({ value }) => value);
    assert.deepEqual(entries.slice(entries.indexOf("Quantity"), -1), [
        "Quantity", "Item Name", "Rate", "Tax", "Amount", "3", "Plate", "0.00000007 BTC", "0%", "0.00000021 BTC"
    ]);
    assert.ok(entries.includes("2026-02-07") && entries.includes("2026-03-07"));
    assert.equal(entries.filter(v => v === "0.00000021 BTC").length, 2);
    assert.ok(entries.every(v => !v.includes("$")));
});

test("optional dates and tax are omitted, long values wrap and page headers repeat", () => {
    const address = "W".repeat(220);
    const name = "M".repeat(2400);
    const entries = render({
        issue_date: "2024-09-01", currency: "dai", wallet_address: address, total: "28.50",
        items: [{ quantity: "1", name, rate: 28.5, amount: "28.50" }]
    });
    const values = entries.map(e => e.value);
    assert.ok(!values.includes("Due Date:") && !values.includes("Tax"));
    assert.ok(values.includes("28.50 DAI"));
    assert.equal(values.filter(v => /^W+$/.test(v)).join(""), address);
    assert.equal(values.filter(v => /^M+$/.test(v)).join(""), name);
    const pages = new Set(entries.filter(e => /^M+$/.test(e.value)).map(e => e.page));
    assert.ok(pages.size > 1);
    for (const page of pages) {
        assert.equal(entries.filter(e => e.page === page && e.value === "Quantity").length, 1);
    }
});
