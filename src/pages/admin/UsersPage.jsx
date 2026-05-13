import React, { useEffect, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import { api } from "../../services/api";
import "./UserPage.css";

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    roleName: "Customer",
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const USERS_PER_PAGE = 10;

  const [showForm, setShowForm] = useState(false); // NEW

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    const filtered = users.filter(
      (user) =>
        user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredUsers(filtered);
    setCurrentPage(1);
  }, [searchTerm, users]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get("/admin/users");
      setUsers(response.users || []);
    } catch (error) {
      console.error("Failed to fetch users:", error);
    } finally {
      setLoading(false);
    }
  };

  const changeRole = async (id, roleName) => {
    try {
      const res = await api.put(`/admin/user/role/${id}`, { roleName });
      setUsers((prev) => prev.map((u) => (u.id === id ? res.user : u)));
    } catch {
      alert("Role change failed");
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await api.post("/auth/register", newUser);
      alert("User created successfully!");
      setNewUser({ name: "", email: "", password: "", roleName: "Customer" });
      fetchUsers();          // refresh list
      setShowForm(false);    // back to list page
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create user");
    }
  };

  const currentUsers = filteredUsers.slice(
    (currentPage - 1) * USERS_PER_PAGE,
    currentPage * USERS_PER_PAGE
  );

  const totalPages = Math.ceil(filteredUsers.length / USERS_PER_PAGE);

  return (
    <AdminLayout>
      <div className="users-page">

        {/* Header like product page */}
        <div className="page-header">
          <div>
            <h1 className="page-title">Users</h1>
            <p className="page-subtitle">
              Manage your user accounts and roles.
            </p>
          </div>

          {!showForm && (
            <button
              className="add-user-btn"
              onClick={() => {
                setNewUser({
                  name: "",
                  email: "",
                  password: "",
                  roleName: "Customer",
                });
                setShowForm(true);
              }}
            >
              + Add User
            </button>
          )}
        </div>

        {/* CREATE USER PAGE (like Add Product page) */}
        {showForm && (
          <div className="user-form-page">
            <div className="form-page-header">
              <div>
                <h2>{/* always create here */}Add New User</h2>
                <small>Enter details to create a new account.</small>
              </div>
              <button
                className="form-close-btn"
                onClick={() => setShowForm(false)}
              >
                ✕
              </button>
            </div>

            <form className="user-form-card" onSubmit={handleCreateUser}>
              <div className="form-row">
                <label>Name</label>
                <input
                  type="text"
                  placeholder="Enter full name"
                  value={newUser.name}
                  onChange={(e) =>
                    setNewUser({ ...newUser, name: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-row">
                <label>Email</label>
                <input
                  type="email"
                  placeholder="user@example.com"
                  value={newUser.email}
                  onChange={(e) =>
                    setNewUser({ ...newUser, email: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-row two-cols">
                <div>
                  <label>Password</label>
                  <input
                    type="password"
                    placeholder="Enter secure password"
                    value={newUser.password}
                    onChange={(e) =>
                      setNewUser({ ...newUser, password: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label>Role</label>
                  <select
                    value={newUser.roleName}
                    onChange={(e) =>
                      setNewUser({ ...newUser, roleName: e.target.value })
                    }
                  >
                    <option value="Customer">Customer</option>
                    <option value="Seller">Seller</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
              </div>

              <div className="user-form-actions">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button type="submit">Create User</button>
              </div>
            </form>
          </div>
        )}

        {/* USERS TABLE PAGE (same page, hidden when showForm = true) */}
        {!showForm && (
          <div className="table-section">
            <div className="table-header">
              <h2 className="table-title">All Users</h2>
              <div className="table-controls">
                <div className="search-input">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      stroke="currentColor"
                      strokeWidth="2"
                      fill="none"
                    />
                  </svg>
                  <input
                    type="text"
                    placeholder="Search users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {loading ? (
              <div className="loading-skeleton">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="skeleton-row"></div>
                ))}
              </div>
            ) : (
              <>
                <div className="table-container">
                  <table className="users-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentUsers.length > 0 ? (
                        currentUsers.map((user) => (
                          <tr key={user.id}>
                            <td>
                              <div className="user-info">
                                <div className="user-avatar">
                                  {user.name?.charAt(0)?.toUpperCase() || "U"}
                                </div>
                                <span>{user.name || "N/A"}</span>
                              </div>
                            </td>
                            <td>{user.email || "N/A"}</td>
                            <td>
                              <span
                                className={`role-badge role-${(
                                  user.role?.name || user.role
                                )?.toLowerCase()}`}
                              >
                                {user.role?.name || user.role || "Customer"}
                              </span>
                            </td>
                            <td>
                              <span className="status-badge active">
                                Active
                              </span>
                            </td>
                            <td>
                              <select
                                value={user.role?.name || user.role || "Customer"}
                                onChange={(e) =>
                                  changeRole(user.id, e.target.value)
                                }
                                className="role-selector"
                              >
                                <option value="Customer">Customer</option>
                                <option value="Seller">Seller</option>
                                <option value="Admin">Admin</option>
                              </select>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="5" className="no-data">
                            <div>No users found</div>
                            <p>
                              {searchTerm
                                ? "Try adjusting your search terms"
                                : "Click Add User to create your first user"}
                            </p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {totalPages > 1 && (
                  <div className="pagination">
                    <button
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(currentPage - 1)}
                      className="page-btn"
                    >
                      Previous
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => (
                      <button
                        key={i + 1}
                        className={`page-btn ${
                          currentPage === i + 1 ? "active" : ""
                        }`}
                        onClick={() => setCurrentPage(i + 1)}
                      >
                        {i + 1}
                      </button>
                    ))}
                    <button
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(currentPage + 1)}
                      className="page-btn"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
