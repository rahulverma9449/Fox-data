import React, { useState } from "react";
import Card from "../primitives/Card.jsx";
import AddUserPage from "./AddUserPage";
import "../styles/UsersRoles.css";

const mockUsers = [
  { email: "admin@example.com", role: "Admin" },
  { email: "steward@example.com", role: "Steward" },
  { email: "viewer@example.com", role: "Read-only" },
];

export default function UsersRoles() {
  const [users, setUsers] = useState(mockUsers);
  const [showAddUser, setShowAddUser] = useState(false);
  const [search, setSearch] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });

  const handleAddUser = (newUser) => {
    setUsers([...users, newUser]);
    setShowAddUser(false);
  };

  const handleRoleChange = (email, role) => {
    setUsers(users.map((u) => (u.email === email ? { ...u, role } : u)));
  };

  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const sortedUsers = [...users].sort((a, b) => {
    if (!sortConfig.key) return 0;
    const valA = a[sortConfig.key].toLowerCase();
    const valB = b[sortConfig.key].toLowerCase();
    if (valA < valB) return sortConfig.direction === "asc" ? -1 : 1;
    if (valA > valB) return sortConfig.direction === "asc" ? 1 : -1;
    return 0;
  });

  const filtered = sortedUsers.filter(
    (u) =>
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.role.toLowerCase().includes(search.toLowerCase())
  );

  if (showAddUser) {
    return (
      <AddUserPage
        onSave={handleAddUser}
        onCancel={() => setShowAddUser(false)}
      />
    );
  }

  const renderArrow = (key) => {
    if (sortConfig.key !== key) return "⇅";
    return sortConfig.direction === "asc" ? "↑" : "↓";
  };

  return (
    <Card title="Users & Roles">
     

      {/* Users Table */}
      <table className="table">
        <thead>
          <tr>
            <th onClick={() => handleSort("email")} style={{ cursor: "pointer" }}>
              Email {renderArrow("email")}
            </th>
            <th onClick={() => handleSort("role")} style={{ cursor: "pointer" }}>
              Role {renderArrow("role")}
            </th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((u, index) => (
            <tr key={index}>
              <td>{u.email}</td>
              <td>
                <select
                  className="input"
                  value={u.role}
                  onChange={(e) => handleRoleChange(u.email, e.target.value)}
                >
                  <option>Admin</option>
                  <option>Steward</option>
                  <option>Read-only</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button
        className="btn-primary mt-2"
        onClick={() => setShowAddUser(true)}
      >
        Add User
      </button>
    </Card>
  );
}
