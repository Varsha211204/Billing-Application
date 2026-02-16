import { useParams, useNavigate } from "react-router-dom";
import styles from "./InvoiceDetail.module.css";
import {
  getInvoices,
  type Invoice,
  type InvoiceItem,
  type ReturnRecord
} from "../PaymentReceipts/invoiceStorage";
import { useEffect, useState } from "react";

const InvoiceDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoiceData, setInvoiceData] = useState<Invoice | null>(null);

  useEffect(() => {
    const invoices = getInvoices();
    const found = invoices.find(
      inv => inv.id === id || inv.invoiceNumber === id
    );
    if (found) setInvoiceData(found);
  }, [id]);

  if (!invoiceData) {
    return (
      <div className={styles.page}>
        <div className={styles.card}>
          <h3>Invoice not found</h3>
          <button onClick={() => navigate("/invoices")}>Back</button>
        </div>
      </div>
    );
  }

  /* =========================================================
     FIX 1 — CALCULATE REMAINING ITEMS AFTER RETURNS
     ========================================================= */

  const items: InvoiceItem[] =
    invoiceData.items?.map((item, index) => {
      const returnedQty =
        invoiceData.returns
          ?.filter(r => r.invoice_item_id === `itm-${index}`)
          .reduce((sum, r) => sum + r.return_quantity, 0) || 0;

      return {
        ...item,
        quantity: item.quantity - returnedQty
      };
    }) || [];

  /* =========================================================
     CALCULATIONS (LIVE AFTER RETURNS)
     ========================================================= */

  const lineTotal = (i: InvoiceItem) => {
    const base = i.quantity * i.unitPrice;
    return base - (base * i.discount) / 100;
  };

  const taxAmount = (i: InvoiceItem) => {
    return (lineTotal(i) * i.tax) / 100;
  };

  const subtotal = items.reduce((s, i) => s + lineTotal(i), 0);
  const totalTax = items.reduce((s, i) => s + taxAmount(i), 0);
  const totalDiscount = items.reduce(
    (s, i) => s + (i.quantity * i.unitPrice * i.discount) / 100,
    0
  );

  const grandTotal = subtotal + totalTax;

  /* =========================================================
     FIX 2 — REMAINING QTY PER RETURN RECORD
     ========================================================= */

  const getRemainingQty = (ret: ReturnRecord) => {
    const originalItem = invoiceData.items?.find(
      (_, index) => `itm-${index}` === ret.invoice_item_id
    );

    if (!originalItem) return 0;

    const totalReturned =
      invoiceData.returns
        ?.filter(r => r.invoice_item_id === ret.invoice_item_id)
        .reduce((sum, r) => sum + r.return_quantity, 0) || 0;

    return originalItem.quantity - totalReturned;
  };

  /* =========================================================
     FIX 3 — CHECK IF ALL ITEMS RETURNED (LOCK RETURN)
     ========================================================= */

  const allReturned = items.every(i => i.quantity <= 0);

  /* =========================================================
     STATUS COLOR
     ========================================================= */

  const getStatusClass = () => {
    if (invoiceData.status === "paid") return styles.paid;
    if (invoiceData.status === "partially_paid") return styles.pending;
    return styles.cancelled;
  };

  /* =========================================================
     ACTIONS
     ========================================================= */

  const receivePayment = () => {
    navigate(`/payments/receive/${invoiceData.id}`, {
      state: {
        invoiceNo: invoiceData.invoiceNumber,
        customer: invoiceData.customerName,
        balance: invoiceData.balanceAmount
      }
    });
  };

  const cancelInvoice = () => alert("Cancel Invoice (backend later)");

  /* =========================================================
     UI
     ========================================================= */

  return (
    <div className={styles.page}>
      <h2 className={styles.header}>Invoice Details</h2>

      {/* HEADER */}
      <div className={styles.card}>
        <div className={styles.headerRow}>
          <div>
            <h3>{invoiceData.invoiceNumber}</h3>
            <p className={styles.customer}>{invoiceData.customerName}</p>
          </div>

          <span className={`${styles.status} ${getStatusClass()}`}>
            {invoiceData.status.toUpperCase()}
          </span>
        </div>

        <div className={styles.meta}>
          <p><strong>Issue Date:</strong> {invoiceData.date}</p>
          <p><strong>Due Date:</strong> {invoiceData.dueDate}</p>
        </div>
      </div>

      {/* ================= INVOICE ITEMS ================= */}

      <div className={styles.card}>
        <h3>Invoice Items</h3>

        <table className={styles.table}>
          <thead>
            <tr>
              <th>Description</th>
              <th>Qty</th>
              <th>Unit Price</th>
              <th>Discount %</th>
              <th>Tax %</th>
              <th>Tax Amt</th>
              <th>Total (Pre-Tax)</th>
              <th>Total (After-Tax)</th>
              <th>HSN</th>
            </tr>
          </thead>

          <tbody>
            {items.map((item, i) => (
              <tr key={i}>
                <td>{item.description}</td>
                <td>{item.quantity}</td>
                <td>₹ {item.unitPrice}</td>
                <td>{item.discount}%</td>
                <td>{item.tax}%</td>
                <td>₹ {taxAmount(item).toFixed(2)}</td>
                <td>₹ {lineTotal(item).toFixed(2)}</td>
                <td>₹ {(lineTotal(item) + taxAmount(item)).toFixed(2)}</td>
                <td>{item.hsnCode}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ================= RETURN TABLE ================= */}

      {invoiceData.returns && invoiceData.returns.length > 0 && (
        <div className={styles.card}>
          <h3>Return Details / Credit Notes</h3>

          <table className={styles.table}>
            <thead>
              <tr>
                <th>Item</th>
                <th>Returned Qty</th>
                <th>Remaining Qty</th>
                <th>Unit Price</th>
                <th>Refund Amount</th>
                <th>Reason</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {invoiceData.returns.map((ret, i) => (
                <tr key={i}>
                  <td>{ret.item_description}</td>
                  <td>{ret.return_quantity}</td>
                  <td>{getRemainingQty(ret)}</td>
                  <td>₹ {ret.unit_price}</td>
                  <td>₹ {ret.refund_amount}</td>
                  <td>{ret.return_reason}</td>
                  <td>{ret.returned_at}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ================= SUMMARY ================= */}

      <div className={styles.card}>
        <h3>Summary</h3>

        <div className={styles.summary}>
          <div><span>Subtotal</span><span>₹ {subtotal.toFixed(2)}</span></div>
          <div><span>Total Discount</span><span>₹ {totalDiscount.toFixed(2)}</span></div>
          <div><span>Total Tax</span><span>₹ {totalTax.toFixed(2)}</span></div>

          <div className={styles.grand}>
            <span>Grand Total</span>
            <span>₹ {grandTotal.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* ================= ACTION BUTTONS ================= */}

      <div className={styles.actions}>
  <button onClick={() => navigate("/invoices")}>Back</button>

  <div className={styles.actionRight}>
    {/* RECEIVE PAYMENT */}
    <button
      onClick={receivePayment}
      className={styles.primary}
      disabled={invoiceData.balanceAmount === 0}
    >
      Receive Payment
    </button>

    {/* CREATE RETURN */}
    <button
      onClick={() => navigate(`/invoices/${invoiceData.id}/return`)}
      className={styles.secondary}
      disabled={allReturned}
    >
      Create Return
    </button>

    {/* CANCEL INVOICE */}
    <button
      onClick={cancelInvoice}
      className={styles.danger}
      disabled={invoiceData.status === "paid"}
    >
      Cancel Invoice
    </button>
  </div>
</div>

    </div>
  );
};

export default InvoiceDetail;