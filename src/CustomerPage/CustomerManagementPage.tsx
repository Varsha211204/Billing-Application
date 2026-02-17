import { useNavigate } from "react-router-dom";
import { useState, useMemo } from "react";
import type { FormEvent } from "react";
import {
  FiPlus,
  FiEye,
  FiEdit,
  FiPhone,
  FiMail,
  FiSearch,
} from "react-icons/fi";

import { useDashboard } from "../DashboardPage/DashboardContext";

import "./CustomerManagement.css";

type ViewMode = "list" | "add" | "edit" | "view";

export default function CustomerManagement() {
  const {
    customers,
    userRole,
    addCustomer,
    updateCustomer,
    removeCustomer,
  } = useDashboard();

  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [selectedCustomer, setSelectedCustomer] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "blocked" | "frequent"
  >("all");

  const navigate = useNavigate();

  // Form state
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    alternatePhone: "",

    email: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    gstTaxId: "",
    panNumber: "",
    creditLimit: 0,

  });

  // Get selected customer data
  const customer = useMemo(
    () => customers.find((c) => c.id === selectedCustomer),
    [customers, selectedCustomer]
  );

  // Filter and search customers
  const filteredCustomers = useMemo(() => {
    let filtered = customers;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.phone.includes(query) ||
          c.customerId.toLowerCase().includes(query)
      );
    }



    if (statusFilter === "pending") {
      filtered = filtered.filter((c) => {
        const invoiceDues = c.purchaseHistory.reduce(
          (sum, inv) => sum + (inv.amount - inv.paid),
          0
        );
        const loanDues = (c.loans || []).reduce(
          (sum, loan) => sum + (loan.status === "active" ? (loan.amount - (loan.recoveredAmount || 0)) : 0),
          0
        );
        const pendingDues = invoiceDues + loanDues;
        return pendingDues > 0 || c.creditUsed > 0;
      });
    } else if (statusFilter === "frequent") {
      filtered = filtered.filter((c) => c.purchaseHistory.length >= 5);
    } else if (statusFilter === "blocked") {
      filtered = filtered.filter((c) => c.isBlocked);
    }

    return filtered;
  }, [customers, searchQuery, statusFilter]);

  // Calculate pending dues for a customer
  const getPendingDues = (customerId: string) => {
    const cust = customers.find((c) => c.id === customerId);
    if (!cust) return 0;

    const invoiceDues = cust.purchaseHistory.reduce(
      (sum, inv) => sum + (inv.amount - inv.paid),
      0
    );

    const loanDues = (cust.loans || []).reduce(
      (sum, loan) => sum + (loan.status === "active" ? (loan.amount - (loan.recoveredAmount || 0)) : 0),
      0
    );

    return invoiceDues + loanDues;
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      firstName: "",
      lastName: "",
      phone: "",
      alternatePhone: "",

      email: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
      gstTaxId: "",
      panNumber: "",
      creditLimit: 0,

    });
  };

  // Handle form submit
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const commonData = {
      name: `${formData.firstName.trim()} ${formData.lastName.trim()}`.trim(),
      phone: formData.phone.trim(),
      alternatePhone: formData.alternatePhone.trim(),

      email: formData.email.trim(),
      address: formData.address.trim(),
      city: formData.city.trim(),
      state: formData.state.trim(),
      pincode: formData.pincode.trim(),
      gstTaxId: formData.gstTaxId.trim().toUpperCase(),
      panNumber: formData.panNumber.trim().toUpperCase(),

    };

    if (viewMode === "add") {
      // Check for duplicate customer by phone
      const isDuplicate = customers.some(c => c.phone === commonData.phone);
      if (isDuplicate) {
        alert("Customer already exists");
        return;
      }

      const newId = addCustomer({
        ...commonData,
        creditLimit: userRole === "Admin" ? formData.creditLimit : 0,
        creditUsed: 0,
        isBlocked: false,
        purchaseHistory: [],
        creditRewards: 0,
        loans: [],
      });
      setSelectedCustomer(newId);
      setViewMode("edit");
      alert("Customer saved successfully. You can now add a loan or go back.");
    } else if (viewMode === "edit" && selectedCustomer) {
      updateCustomer(selectedCustomer, {
        ...commonData,
        creditLimit: userRole === "Admin" ? formData.creditLimit : customer?.creditLimit || 0,
      });
      resetForm();
      setViewMode("list");
      setSelectedCustomer(null);
    }
  };

  // Handle edit click
  const handleEdit = (customerId: string) => {
    const cust = customers.find((c) => c.id === customerId);
    if (cust) {
      setSelectedCustomer(customerId);

      const nameParts = (cust.name || "").trim().split(/\s+/);
      const fName = nameParts[0] || "";
      const lName = nameParts.slice(1).join(" ") || "";

      setFormData({
        firstName: fName,
        lastName: lName,
        phone: cust.phone,
        alternatePhone: cust.alternatePhone || "",

        email: cust.email,
        address: cust.address,
        city: cust.city || "",
        state: cust.state || "",
        pincode: cust.pincode || "",
        gstTaxId: cust.gstTaxId || "",
        panNumber: cust.panNumber || "",
        creditLimit: cust.creditLimit,

      });
      setViewMode("edit");
    }
  };

  // Handle view click
  const handleView = (customerId: string) => {
    setSelectedCustomer(customerId);
    setViewMode("view");
  };

  // Handle delete
  const handleDelete = (customerId: string) => {
    if (window.confirm("Are you sure you want to delete this customer?")) {
      removeCustomer(customerId);
    }
  };

  // Handle add new
  const handleAddNew = () => {
    resetForm();
    setSelectedCustomer(null);
    setViewMode("add");
  };

  // Handle back
  const handleBack = () => {
    resetForm();
    setSelectedCustomer(null);
    setViewMode("list");
  };


  // Render List View
  if (viewMode === "list") {
    return (
      <>
        <section className="page-hero panel" style={{ alignItems: 'center' }}>
          <div className="filter-group wide" style={{ flex: 1, marginBottom: 0 }}>
            <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', width: '100%' }}>
              <FiSearch style={{ position: 'absolute', left: '12px', color: '#6b7280', fontSize: '14px', pointerEvents: 'none' }} />
              <input
                type="text"
                placeholder="Search by name, phone, or customer ID"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ background: 'white', width: '100%', padding: '10px 12px 10px 36px', borderRadius: '10px', border: '1px solid var(--border)' }}
              />
            </div>
          </div>
          <div className="hero-actions">
            {(userRole === "Admin" || userRole === "Staff") && (
              <>
                <button className="primary-btn" onClick={handleAddNew}>
                  <FiPlus />
                  Add Customer
                </button>

                <button
                  className="primary-btn"
                  style={{ background: "white", color: "var(--primary)", border: "1px solid var(--primary)", boxShadow: "none" }}
                  onClick={() => navigate("/loan-recovery")}
                >
                  <FiPlus />
                  Loan Recovery
                </button>

                <button
                  className="primary-btn"
                  style={{ background: "white", color: "var(--primary)", border: "1px solid var(--primary)", boxShadow: "none" }}
                  onClick={() => navigate("/view-history")}
                >
                  <FiEye />
                  View History
                </button>
              </>
            )}
          </div>
        </section>

        <section className="panel filter-panel" style={{ marginTop: 0 }}>
          <div className="filter-row" style={{ gridTemplateColumns: '1fr 1fr' }}>

            <div className="filter-group">
              <label>Status</label>
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value as "all" | "pending" | "frequent"
                  )
                }
                style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid var(--border)', background: 'white' }}
              >
                <option value="all">All Status</option>
                <option value="pending">Pending dues</option>
                <option value="frequent">Frequent customers</option>
              </select>
            </div>
          </div>
        </section>

        <section className="panel list-panel">
          <div className="panel-header">
            <div>
              <h3>Customer List</h3>
              <p className="muted">Track balances and quick actions</p>
            </div>
            <div className="pill stat-pill">
              Total customers: {filteredCustomers.length.toLocaleString("en-IN")}
            </div>
          </div>

          <div className="table-wrapper customer-table-wrapper">
            <table className="customer-table modern">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Customer ID</th>
                  <th>Customer</th>

                  <th>Contact</th>
                  <th>Loan Status</th>
                  <th>Total Amount</th>
                  <th>Pending Dues</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="empty-state">
                      No customers found
                    </td>
                  </tr>
                ) : (
                  filteredCustomers.map((customer, index) => {
                    const pendingDues = getPendingDues(customer.id);
                    const hasActiveLoan = customer.loans && customer.loans.some(l => l.status === "active");
                    const hasPaidLoan = customer.loans && customer.loans.some(l => l.status === "paid");

                    // Calculate Total Amount
                    const loans = customer.loans || [];
                    const totalLoanAmount = loans.reduce((sum, l) => sum + l.amount, 0);

                    const invoices = customer.purchaseHistory || [];
                    const totalInvoiceAmount = invoices.reduce((sum, inv) => sum + inv.amount, 0);

                    const totalAmount = totalLoanAmount + totalInvoiceAmount;

                    let loanStatusLabel = "Not Taken";
                    let loanStatusClass = "success";

                    if (hasActiveLoan) {
                      loanStatusLabel = "Loan Taken";
                      loanStatusClass = "warning";
                    } else if (hasPaidLoan) {
                      loanStatusLabel = "Loan Recovered";
                      loanStatusClass = "success";
                    }

                    return (
                      <tr key={customer.id}>
                        <td>{index + 1}</td>
                        <td className="mono">{customer.customerId}</td>
                        <td className="customer-cell">
                          <div className="customer-name">{customer.name}</div>
                          <div className="customer-subtext">
                            {[customer.city, customer.state].filter(Boolean).join(", ") || customer.address || "No address"}
                          </div>
                        </td>

                        <td className="contact-cell">
                          <span className="contact-row">
                            <FiPhone /> {customer.phone}
                          </span>
                          <span className="contact-row">
                            <FiMail /> {customer.email}
                          </span>
                        </td>
                        <td>
                          <span className={`status-pill ${loanStatusClass}`}>{loanStatusLabel}</span>
                        </td>
                        <td>
                          <span style={{ fontWeight: 500 }}>₹{totalAmount.toLocaleString("en-IN")}</span>
                        </td>
                        <td>
                          {pendingDues > 0 ? (
                            <span className="text-danger">₹{pendingDues.toLocaleString("en-IN")}</span>
                          ) : (
                            <span className="text-success">₹0</span>
                          )}
                        </td>
                        <td>
                          <div className="table-actions">
                            <button className="btn-view" onClick={() => handleView(customer.id)}>
                              View
                            </button>
                            {(userRole === "Admin" || userRole === "Staff") && (
                              <button className="btn-edit" onClick={() => handleEdit(customer.id)}>
                                Edit
                              </button>
                            )}
                            {userRole === "Admin" && (
                              <button
                                className="btn-delete"
                                onClick={() => handleDelete(customer.id)}
                              >
                                Deactivate
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </>
    );
  }

  // Render Add/Edit Form
  if (viewMode === "add" || viewMode === "edit") {
    return (
      <>
        <section className="panel">
          <div className="panel-header">
            <h3>{viewMode === "add" ? "Add Customer" : "Edit Customer"}</h3>
          </div>

          <form onSubmit={handleSubmit} className="form-grid" style={{ paddingBottom: '200px' }}>
            {/* Basic Details */}
            <div className="form-section-title">Basic Details</div>

            <div className="form-row">
              <label>
                <span>First Name <span className="required">*</span></span>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) =>
                    setFormData({ ...formData, firstName: e.target.value })
                  }
                  placeholder="Enter first name"
                  required
                />
              </label>
              <label>
                <span>Last Name <span className="required">*</span></span>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) =>
                    setFormData({ ...formData, lastName: e.target.value })
                  }
                  placeholder="Enter last name"
                  required
                />
              </label>
            </div>

            <div className="form-row">
              <label>
                <span>Email <span className="required">*</span></span>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="customer@email.com"
                  required
                />
              </label>
              <label>
                <span>Phone <span className="required">*</span></span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ padding: '10px 12px', background: '#f3f4f6', border: '1px solid var(--border)', borderRadius: '10px', color: '#6b7280', fontSize: '14px', fontWeight: 500 }}>
                    +91
                  </span>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                      setFormData({ ...formData, phone: val });
                    }}
                    onBlur={() => {
                      if (formData.phone && formData.phone.length !== 10) {
                        alert("Number is invalid");
                      }
                    }}
                    placeholder="9876543210"
                    style={{ flex: 1, padding: '10px', border: '1px solid var(--border)', borderRadius: '10px', outline: 'none' }}
                    required
                  />
                </div>
                {formData.phone && formData.phone.length !== 10 && (
                  <span style={{ color: 'red', fontSize: '12px', marginTop: '4px', display: 'block' }}>Number is invalid</span>
                )}
              </label>
            </div>



            <div className="form-row">
              <label>
                <span>Credit Limit (₹)</span>
                <input
                  type="number"
                  value={formData.creditLimit}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      creditLimit: Number(e.target.value) || 0,
                    })
                  }
                  placeholder="50000"
                  min={0}
                  disabled={userRole !== "Admin"}
                />
              </label>
            </div>

            {/* Address Details */}
            <hr className="form-divider" />
            <div className="form-section-title">Address Information</div>

            <div className="form-row">
              <label className="full-width">
                <span>Street Address</span>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  placeholder="#123, Street Name"
                />
              </label>
            </div>
            <div className="form-row">
              <label>
                <span>City</span>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) =>
                    setFormData({ ...formData, city: e.target.value })
                  }
                  placeholder="City"
                />
              </label>
              <label>
                <span>State</span>
                <div style={{ position: 'relative', zIndex: 50 }}>
                  <CustomDropdown
                    options={[
                      "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat",
                      "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra",
                      "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim",
                      "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
                      "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu",
                      "Lakshadweep", "Delhi", "Puducherry", "Ladakh", "Jammu and Kashmir"
                    ]}
                    value={formData.state}
                    onChange={(val) => setFormData({ ...formData, state: val })}
                    placeholder="Select State"
                  />
                </div>
              </label>
              <label>
                <span>Pincode</span>
                <input
                  type="text"
                  value={formData.pincode}
                  onChange={(e) =>
                    setFormData({ ...formData, pincode: e.target.value })
                  }
                  placeholder="123456"
                />
              </label>
            </div>

            {/* Tax Info */}
            <hr className="form-divider" />
            <div className="form-section-title">Tax Information</div>

            <div className="form-row">
              <label>
                <span>PAN Number</span>
                <input
                  type="text"
                  value={formData.panNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, panNumber: e.target.value.toUpperCase() })
                  }
                  placeholder="ABCDE1234F"
                  maxLength={10}
                />
              </label>
              <label>
                <span>GST/Tax ID</span>
                <input
                  type="text"
                  value={formData.gstTaxId}
                  onChange={(e) =>
                    setFormData({ ...formData, gstTaxId: e.target.value.toUpperCase() })
                  }
                  placeholder="GST123456789"
                />
              </label>
              <div />
            </div>



            <div className="form-actions display-flex-end">
              <button type="button" className="secondary-btn" onClick={handleBack}>
                Back
              </button>
              <button type="submit" className="primary-btn">
                {viewMode === "add" ? "Save Customer" : "Update Customer"}
              </button>

              <button
                type="button"
                className="secondary-btn"
                style={{ marginLeft: 8 }}
                onClick={() =>
                  navigate("/create-loan", {
                    state: {
                      customer: {
                        name: `${formData.firstName} ${formData.lastName}`.trim(),
                        phone: formData.phone,

                        email: formData.email,
                        address: formData.address,
                        city: formData.city,
                        state: formData.state,
                        pincode: formData.pincode,
                        gstTaxId: formData.gstTaxId,
                        panNumber: formData.panNumber,
                        creditLimit: formData.creditLimit,
                        loans: [],
                      },
                    },
                  })
                }
              >
                Create Loan
              </button>
            </div>
          </form>
        </section>
      </>
    );
  }

  // Render View Mode
  if (viewMode === "view" && customer) {
    const pendingDues = getPendingDues(customer.id);
    const totalPurchases = customer.purchaseHistory.length;
    const totalSpent = customer.purchaseHistory.reduce(
      (sum, inv) => sum + inv.amount,
      0
    );

    return (
      <>
        <section className="panel">
          <div className="panel-header">
            <h3>View Customer</h3>
          </div>

          <div className="customer-view">
            <div className="view-section">
              <h4>Basic & Address Information</h4>
              <div className="view-grid">
                <div className="view-item">
                  <span className="view-label">Customer ID:</span>
                  <span className="view-value">{customer.customerId}</span>
                </div>
                <div className="view-item">
                  <span className="view-label">Name:</span>
                  <span className="view-value">{customer.name}</span>
                </div>
                <div className="view-item">
                  <span className="view-label">Phone:</span>
                  <span className="view-value">{customer.phone}</span>
                </div>
                <div className="view-item">
                  <span className="view-label">Alt Phone:</span>
                  <span className="view-value">{customer.alternatePhone || "-"}</span>
                </div>
                <div className="view-item">
                  <span className="view-label">Email:</span>
                  <span className="view-value">{customer.email}</span>
                </div>

                <div className="view-item full-width">
                  <span className="view-label">Address:</span>
                  <span className="view-value">
                    {customer.address}
                    {customer.city && `, ${customer.city}`}
                    {customer.state && `, ${customer.state}`}
                    {customer.pincode && ` - ${customer.pincode}`}
                  </span>
                </div>
              </div>
            </div>

            <div className="view-section">
            </div>


            <div className="view-section">
              <h4>System Information</h4>
              <div className="view-grid">
                <div className="view-item">
                  <span className="view-label">Created By:</span>
                  <span className="view-value">{customer.createdBy || "-"}</span>
                </div>
                <div className="view-item">
                  <span className="view-label">Created At:</span>
                  <span className="view-value">
                    {customer.createdAt
                      ? new Date(customer.createdAt).toLocaleString("en-IN")
                      : "-"}
                  </span>
                </div>
                <div className="view-item">
                  <span className="view-label">Last Updated:</span>
                  <span className="view-value">
                    {customer.updatedAt
                      ? new Date(customer.updatedAt).toLocaleString("en-IN")
                      : "-"}
                  </span>
                </div>
              </div>
            </div>

            {userRole === "Admin" && (
              <div className="view-section">
                <h4>Credit Information</h4>
                <div className="view-grid">
                  <div className="view-item">
                    <span className="view-label">Credit Limit:</span>
                    <span className="view-value">
                      ₹{customer.creditLimit.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Credit Used:</span>
                    <span className="view-value">
                      ₹{customer.creditUsed.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Available Credit:</span>
                    <span className="view-value">
                      ₹{(customer.creditLimit - customer.creditUsed).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="view-item">
                    <span className="view-label">Status:</span>
                    <span className="view-value">
                      {customer.isBlocked ? (
                        <span className="pill danger">Blocked</span>
                      ) : (
                        <span className="pill success">Active</span>
                      )}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div className="view-section">
              <h4>Purchase History</h4>
              <div className="view-grid">
                <div className="view-item">
                  <span className="view-label">Total Purchases:</span>
                  <span className="view-value">{totalPurchases}</span>
                </div>
                <div className="view-item">
                  <span className="view-label">Total Spent:</span>
                  <span className="view-value">
                    ₹{totalSpent.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="view-item">
                  <span className="view-label">Pending Dues:</span>
                  <span className="view-value">
                    {pendingDues > 0 ? (
                      <span className="text-danger">
                        ₹{pendingDues.toLocaleString("en-IN")}
                      </span>
                    ) : (
                      <span className="text-success">₹0</span>
                    )}
                  </span>
                </div>
                <div className="view-item">
                  <span className="view-label">Credit/Rewards:</span>
                  <span className="view-value">
                    ₹{customer.creditRewards.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              {customer.purchaseHistory.length > 0 && (
                <div className="history-table-wrapper">
                  <table className="history-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Invoice ID</th>
                        <th>Amount</th>
                        <th>Paid</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customer.purchaseHistory.map((inv) => (
                        <tr key={inv.id}>
                          <td>{new Date(inv.date).toLocaleDateString()}</td>
                          <td>{inv.id}</td>
                          <td>₹{inv.amount.toLocaleString("en-IN")}</td>
                          <td>₹{inv.paid.toLocaleString("en-IN")}</td>
                          <td>
                            <span
                              className={`pill ${inv.status === "paid"
                                ? "success"
                                : inv.status === "pending"
                                  ? "danger"
                                  : ""
                                }`}
                            >
                              {inv.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="view-section">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h4>Loan History</h4>
              </div>

              {(!customer.loans || customer.loans.length === 0) ? (
                <div className="empty-state-small">
                  No loans taken
                </div>
              ) : (
                <div className="history-table-wrapper">
                  <table className="history-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Date</th>
                        <th>Amount</th>
                        <th>Recovered</th>
                        <th>Balance</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(() => {
                        const events: any[] = [];
                        customer.loans.forEach((loan) => {
                          // Disbursement event
                          events.push({
                            type: 'disbursement',
                            date: loan.createdAt || loan.startDate || '',
                            loan,
                            id: `${loan.id}-init`,
                            amount: 0,
                          });

                          // Individual recovery events
                          (loan.recoveryHistory || []).forEach((rec) => {
                            events.push({
                              type: 'recovery',
                              date: rec.recoveredAt,
                              loan,
                              id: rec.id,
                              amount: rec.amount,
                            });
                          });
                        });

                        // Sort all events by date
                        events.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

                        // Track progress per loan to show cumulative state in each row
                        const progress: Record<string, { total: number; lastRowId: string }> = {};
                        events.forEach((ev) => {
                          if (!progress[ev.loan.id]) progress[ev.loan.id] = { total: 0, lastRowId: '' };
                          progress[ev.loan.id].total += ev.amount;
                          progress[ev.loan.id].lastRowId = ev.id;
                        });

                        const runningTotals: Record<string, number> = {};

                        return events.map((event) => {
                          const loan = event.loan;
                          const currentRunning = runningTotals[loan.id] || 0;
                          const newRunning = currentRunning + event.amount;
                          runningTotals[loan.id] = newRunning;

                          const balance = loan.amount - newRunning;
                          const isFullyPaid = newRunning >= loan.amount;
                          const isMostRecent = progress[loan.id].lastRowId === event.id;

                          return (
                            <tr key={event.id}>
                              <td className="mono" style={{ fontSize: "12px" }}>{loan.id}</td>
                              <td>{new Date(event.date).toLocaleDateString("en-IN")}</td>
                              <td>₹{loan.amount.toLocaleString("en-IN")}</td>
                              <td className={event.type === 'recovery' ? 'text-success' : ''}>
                                ₹{newRunning.toLocaleString("en-IN")}
                              </td>
                              <td className="text-danger">₹{balance.toLocaleString("en-IN")}</td>
                              <td>
                                <span className={`pill ${isFullyPaid ? "success" : "warning"}`}>
                                  {isFullyPaid ? "Recovered" : "Active"}
                                </span>
                              </td>
                              <td>
                                {!isFullyPaid && isMostRecent && (
                                  <button
                                    className="secondary-btn small"
                                    style={{ padding: "4px 8px", fontSize: "12px", height: "auto" }}
                                    onClick={() => navigate("/loan-recovery", { state: { loanId: loan.id } })}
                                  >
                                    Recover
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        });
                      })()}
                    </tbody>
                  </table>
                </div>
              )}
            </div>


            <div className="form-actions">
              <button className="secondary-btn" onClick={handleBack}>
                Back
              </button>

              {(userRole === "Admin" || userRole === "Staff") && (
                <>
                  <button
                    className="primary-btn"
                    onClick={() => handleEdit(customer.id)}
                  >
                    <FiEdit />
                    Edit

                  </button>

                  <button
                    className="primary-btn"
                    onClick={() => navigate("/create-loan", { state: { customer } })}
                  >
                    <FiPlus /> Create Loan
                  </button>
                </>
              )}
            </div>

          </div>

        </section>
      </>
    );
  }

  return null;
}

// Custom Searchable Dropdown Component
function CustomDropdown({
  options,
  value,
  onChange,
  placeholder,
}: {
  options: string[];
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredOptions = options.filter((opt) =>
    opt.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="custom-dropdown" style={{ position: "relative" }}>
      <div
        className="dropdown-trigger"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          padding: "10px 12px",
          border: "1px solid var(--border)",
          borderRadius: "10px",
          background: "white",
          cursor: "pointer",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: "14px",
          minHeight: "42px",
        }}
      >
        <span style={{ color: value ? "var(--text)" : "#9ca3af" }}>
          {value || placeholder}
        </span>
        <span
          style={{
            transform: isOpen ? "rotate(180deg)" : "rotate(0)",
            transition: "transform 0.2s",
            fontSize: "10px",
          }}
        >
          ▼
        </span>
      </div>

      {isOpen && (
        <div
          className="dropdown-menu"
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            background: "white",
            border: "1px solid var(--border)",
            borderRadius: "10px",
            marginTop: "4px",
            boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
            zIndex: 1000,
            maxHeight: "300px",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div style={{ padding: "8px", borderBottom: "1px solid var(--border)" }}>
            <div style={{ position: "relative" }}>
              <FiSearch
                style={{
                  position: "absolute",
                  left: "10px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#9ca3af",
                }}
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search..."
                style={{
                  width: "100%",
                  padding: "8px 8px 8px 32px",
                  border: "1px solid var(--border)",
                  borderRadius: "6px",
                  fontSize: "14px",
                  outline: "none",
                }}
                autoFocus
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          </div>
          <div style={{ overflowY: "auto", flex: 1 }}>
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => (
                <div
                  key={opt}
                  onClick={() => {
                    onChange(opt);
                    setIsOpen(false);
                    setSearchTerm("");
                  }}
                  style={{
                    padding: "10px 12px",
                    cursor: "pointer",
                    fontSize: "14px",
                    background: value === opt ? "#f3f4f6" : "transparent",
                    transition: "background 0.2s",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "#f9fafb")
                  }
                  onMouseLeave={(e) =>
                  (e.currentTarget.style.background =
                    value === opt ? "#f3f4f6" : "transparent")
                  }
                >
                  {opt}
                </div>
              ))
            ) : (
              <div
                style={{
                  padding: "10px 12px",
                  color: "#9ca3af",
                  fontSize: "14px",
                  textAlign: "center",
                }}
              >
                No results found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}