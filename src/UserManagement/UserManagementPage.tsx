import { useState, useMemo } from "react";
import { useDashboard } from "../DashboardPage/DashboardContext";
import {
    FiPlus,
    FiSearch,
    FiEdit2,
    FiMail,
    FiPhone,
    FiCheckCircle,
    FiMinusCircle,
} from "react-icons/fi";
import "./UserManagementPage.css";
import type { User, UserRole, UserStatus } from "../UserManagement/user";

type ViewMode = "list" | "add" | "edit" | "view" | "history";


export default function UserManagementPage() {
    const { users, addUser, updateUser, deleteUser } = useDashboard();
    const [viewMode, setViewMode] = useState<ViewMode>("list");
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
    const [deletedUsers, setDeletedUsers] = useState<User[]>([]);


    // Form State
    const [formData, setFormData] = useState({
        salutation: "Mr",
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        role: "Staff" as UserRole,
        status: "Active" as UserStatus,
        address: "",
        city: "",
        state: "",
        pincode: "",
    });

    const selectedUser = useMemo(
        () => users.find((u) => u.id === selectedUserId),
        [users, selectedUserId]
    );

    const filteredUsers = useMemo(() => {
        return users.filter((user) => {
            const fullName = `${user.salutation} ${user.firstName} ${user.lastName}`;
            const matchesSearch =
                fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (user.roleId && user.roleId.toLowerCase().includes(searchTerm.toLowerCase()));
            return matchesSearch;
        });
    }, [users, searchTerm]);

    const handleBack = () => {
        setViewMode("list");
        setSelectedUserId(null);
    };

    const handleAddNew = () => {
        setFormData({
            salutation: "Mr",
            firstName: "",
            lastName: "",
            email: "",
            phone: "",
            role: "Staff",
            status: "Active",
            address: "",
            city: "",
            state: "",
            pincode: "",
        });
        setSelectedUserId(null);
        setViewMode("add");
    };

    const handleEdit = (user: User) => {
        setSelectedUserId(user.id);
        setFormData({
            salutation: user.salutation,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            phone: user.phone,
            role: user.role,
            status: user.status,
            address: user.address || "",
            city: user.city || "",
            state: user.state || "",
            pincode: user.pincode || "",
        });
        setViewMode("edit");
    };

    const handleView = (userId: string) => {
        setSelectedUserId(userId);
        setViewMode("view");
    };

    const handleDelete = (userId: string) => {
  if (!window.confirm("Are you sure you want to delete this staff member?")) return;

  const user = users.find(u => u.id === userId);
  if (!user) return;

  setDeletedUsers(prev => [
    {
      ...user,
      deleted_at: new Date().toISOString().slice(0, 10),
    } as any,
    ...prev,
  ]);

  deleteUser(userId); // remove from active list
};


    const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  const phoneDigits = formData.phone.replace(/\D/g, "");
  if (phoneDigits.length !== 10) {
    alert("Please enter a valid 10-digit phone number.");
    return;
  }

  if (viewMode === "edit" && selectedUserId) {
    await fetch(`${API}/users/${selectedUserId}`, {
      method: "PUT",
      headers: {
        ...authHeader(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        firstname: formData.firstName,
        lastname: formData.lastName,
        phone: formData.phone,
        status: formData.status,
      }),
    });
  } else {
    await fetch(`${API}/users`, {
      method: "POST",
      headers: {
        ...authHeader(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: formData.email,
        password: "Test123",
        role_id: formData.role,
      }),
    });
  }

  const res = await fetch(`${API}/users`, { headers: authHeader() });
  setUsers(await res.json());

  setViewMode("list");
  setSelectedUserId(null);
};



    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.replace(/\D/g, "").slice(0, 10);
        setFormData({ ...formData, phone: value });
    };

    if (viewMode === "list") {
        return (
            <div className="user-management-container">
                <p className="subtitle" style={{ marginBottom: '12px' }}>Manage system staff and their access levels</p>

                <div className="page-header" style={{ alignItems: 'center', gap: '24px' }}>
                    <div className="panel filter-panel" style={{ flex: 1, margin: 0, padding: '0' }}>
                        <div className="filter-row" style={{ gridTemplateColumns: '1/1' }}>
                            <div className="input-with-icon">
                                <FiSearch className="input-icon" />
                                <input
                                    type="text"
                                    placeholder="Search by name, email or Staff ID..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    style={{ background: 'white', borderRadius: '12px' }}
                                />
                            </div>
                        </div>
                    </div>
                    <div style={{ display: "flex", gap: "10px" }}>
  <button className="primary-btn" onClick={handleAddNew}>
    <FiPlus /> Add User
  </button>

  <button
    className="secondary-btn"
    onClick={() => setViewMode("history")}
  >
    View History
  </button>
</div>

                </div>
                

                <div className="panel user-table-wrapper">
                    <table className="modern-table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Staff Member</th>
                                <th>Staff ID</th>
                                <th>Contact Info</th>
                                <th>Location</th>
                                <th>Status</th>
                                <th className="text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="empty-row">
                                        No staff members found matching your search.
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((user, index) => (
                                    <tr key={user.id}>
                                        <td>{index + 1}</td>
                                        <td>
                                            <div className="user-name">{user.salutation} {user.firstName} {user.lastName}</div>
                                        </td>
                                        <td>
                                            <div className="mono" style={{ fontSize: "13px", fontWeight: "600", color: "var(--primary)" }}>
                                                {user.roleId}
                                            </div>
                                        </td>
                                        <td>
                                            <div className="contact-info">
                                                <div className="info-item">
                                                    <FiPhone /> +91 {user.phone}
                                                </div>
                                                <div className="info-item">
                                                    <FiMail /> {user.email}
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="address-info-cell" style={{ fontSize: "12px", color: "#64748b" }}>
                                                {user.city || "N/A"}, {user.state || "N/A"}
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`status-badge ${user.status.toLowerCase()}`}>
                                                {user.status === "Active" ? <FiCheckCircle /> : <FiMinusCircle />}
                                                {user.status}
                                            </span>
                                        </td>
                                        <td className="text-right">
                                            <div className="table-actions">
                                                <button
                                                    className="btn-view"
                                                    onClick={() => handleView(user.id)}
                                                    title="View Profile"
                                                >
                                                    View
                                                </button>
                                                <button
                                                    className="btn-edit"
                                                    onClick={() => handleEdit(user)}
                                                    title="Edit Staff"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    className="btn-delete"
                                                    onClick={() => handleDelete(user.id)}
                                                    title="Delete Staff"
                                                >
                                                    Deactivate
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    }

    if (viewMode === "view" && selectedUser) {
        return (
            <div className="user-management-container">
                <div className="page-header">
                    <div>
                        <h1>Staff Profile</h1>
                        <p className="subtitle">Detailed information for {selectedUser.firstName} {selectedUser.lastName}</p>
                    </div>
                    <div className="header-actions" style={{ display: 'flex', gap: '12px' }}>
                        <button className="primary-btn" onClick={() => handleEdit(selectedUser)}>
                            <FiEdit2 /> Edit Profile
                        </button>
                    </div>
                </div>

                <div className="profile-content grid-two">
                    <section className="panel">
                        <div className="panel-header"><h3>Personal Information</h3></div>
                        <div className="view-grid">
                            <div className="view-item">
                                <label className="view-label">Full Name</label>
                                <div className="view-value">{selectedUser.salutation} {selectedUser.firstName} {selectedUser.lastName}</div>
                            </div>
                            <div className="view-item">
                                <label className="view-label">Staff ID</label>
                                <div className="view-value mono" style={{ color: "var(--primary)", fontWeight: "600" }}>{selectedUser.roleId}</div>
                            </div>
                            <div className="view-item">
                                <label className="view-label">Email Address</label>
                                <div className="view-value">{selectedUser.email}</div>
                            </div>
                            <div className="view-item">
                                <label className="view-label">Phone Number</label>
                                <div className="view-value">+91 {selectedUser.phone}</div>
                            </div>
                            <div className="view-item">
                                <label className="view-label">Account Status</label>
                                <div className={`view-value status-badge ${selectedUser.status.toLowerCase()}`}>
                                    {selectedUser.status === "Active" ? <FiCheckCircle /> : <FiMinusCircle />}
                                    {selectedUser.status}
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="panel">
                        <div className="panel-header"><h3>Address Details</h3></div>
                        <div className="view-grid">
                            <div className="view-item" style={{ gridColumn: 'span 2' }}>
                                <label className="view-label">Address</label>
                                <div className="view-value">{selectedUser.address || "Not provided"}</div>
                            </div>
                            <div className="view-item">
                                <label className="view-label">City</label>
                                <div className="view-value">{selectedUser.city || "Not provided"}</div>
                            </div>
                            <div className="view-item">
                                <label className="view-label">State</label>
                                <div className="view-value">{selectedUser.state || "Not provided"}</div>
                            </div>
                            <div className="view-item">
                                <label className="view-label">Pincode</label>
                                <div className="view-value">{selectedUser.pincode || "Not provided"}</div>
                            </div>
                        </div>
                    </section>
                </div>

                <div className="page-footer-actions">
                    <button
  className="history-back-btn"
  onClick={() => setViewMode("list")}
>
  ← Back
</button>

                </div>
            </div>
        );
    }
    if (viewMode === "history") {
  return (
    <div className="user-management-container">
      <div className="panel user-table-wrapper">

        {/* ✅ HEADER JUST LIKE CATEGORY PAGE */}
        <div className="table-header">
          <button
            className="history-back-btn"
            onClick={() => setViewMode("list")}
          >
            ← Back
          </button>
        </div>


        <table className="modern-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Staff Member</th>
              <th>Staff ID</th>
              <th>Email</th>
              <th>Deleted At</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>

          <tbody>
            {deletedUsers.length === 0 ? (
              <tr>
                <td colSpan={6} className="empty-row">
                  No deleted users
                </td>
              </tr>
            ) : (
              deletedUsers.map((user, index) => (
                <tr key={user.id}>
                  <td>{index + 1}</td>
                  <td>
                    {user.salutation} {user.firstName} {user.lastName}
                  </td>
                  <td className="mono">{user.roleId}</td>
                  <td>{user.email}</td>
                  <td>{(user as any).deleted_at}</td>
                  <td className="text-right">
                    <button
  className="btn-edit"
  onClick={() => {
    const confirmed = window.confirm("Restore this user?");
    if (!confirmed) return;

    addUser(user);
    setDeletedUsers(prev =>
      prev.filter(u => u.id !== user.id)
    );
  }}
>
  Reactivate
</button>

                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}


    return (
        <div className="user-management-container">
            <div className="page-header">
                <div>
                    <h1>{viewMode === "edit" ? "Edit Staff Details" : "Add New Staff"}</h1>
                    {viewMode === "edit" && (
                        <p className="subtitle">Update information for existing account</p>
                    )}
                </div>
            </div>

            <div className="panel">
                <form onSubmit={handleSubmit} className="user-form-page">
                    <div className="form-grid">
                        <div className="form-section-title">Personal Information</div>
                        <div className="form-group">
                            <label>Salutation</label>
                            <select
                                value={formData.salutation}
                                onChange={(e) => setFormData({ ...formData, salutation: e.target.value })}
                                required
                            >
                                <option value="Mr">Mr</option>
                                <option value="Ms">Ms</option>
                                <option value="Mrs">Mrs</option>
                                <option value="Miss">Miss</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>First Name</label>
                            <input
                                type="text"
                                required
                                value={formData.firstName}
                                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                placeholder="Enter first name"
                            />
                        </div>
                        <div className="form-group">
                            <label>Last Name</label>
                            <input
                                type="text"
                                required
                                value={formData.lastName}
                                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                placeholder="Enter last name"
                            />
                        </div>

                        <div className="form-group">
                            <label>Staff ID</label>
                            <input
                                type="text"
                                disabled
                                value={selectedUserId ? selectedUser?.roleId : "Auto-generated"}
                                style={{ background: "#f1f5f9", fontWeight: "600", color: "var(--primary)" }}
                            />
                        </div>

                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                required
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                placeholder="Enter email address"
                            />
                        </div>

                        <div className="form-group">
                            <label>Phone Number</label>
                            <div style={{ display: "flex", gap: "8px" }}>
                                <span style={{ padding: "10px", background: "#f1f5f9", borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "14px", display: 'flex', alignItems: 'center' }}>+91</span>
                                <input
                                    style={{ flex: 1 }}
                                    type="text"
                                    required
                                    value={formData.phone}
                                    onChange={handlePhoneChange}
                                    placeholder="Enter 10 digit number"
                                />
                            </div>
                        </div>

                        <div className="form-section-title">Address Information</div>
                        <div className="form-group" style={{ gridColumn: "span 2" }}>
                            <label>Full Address</label>
                            <input
                                type="text"
                                value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                placeholder="Enter full address"
                            />
                        </div>
                        <div className="form-group">
                            <label>City</label>
                            <input
                                type="text"
                                value={formData.city}
                                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                placeholder="City"
                            />
                        </div>
                        <div className="form-group">
                            <label>State</label>
                            <input
                                type="text"
                                value={formData.state}
                                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                                placeholder="State"
                            />
                        </div>
                        <div className="form-group">
                            <label>Pincode</label>
                            <input
                                type="text"
                                value={formData.pincode}
                                onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                                placeholder="6-digit Pincode"
                            />
                        </div>
                        <div className="form-group">
                            <label>Account Status</label>
                            <select
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value as UserStatus })}
                            >
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="button" className="cancel-btn small" onClick={handleBack}>
                            Back
                        </button>
                        <button type="submit" className="primary-btn">
                            {viewMode === "edit" ? "Update Staff Profile" : "Create Staff Account"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}