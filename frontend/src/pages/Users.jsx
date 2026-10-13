import React, { useEffect, useState } from "react";
import axios from "axios";

const Users = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");

    const [selectedUser, setSelectedUser] = useState(null);
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [resetting, setResetting] = useState(false);

    const token = localStorage.getItem("token");

    const fetchUsers = async () => {
        try {
            const response = await axios.get(
                "http://192.168.1.19:5000/api/auth/users",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setUsers(response.data.data || []);

        } catch (error) {
            console.error("Failed to fetch users:", error);

            alert(
                error.response?.data?.message ||
                "Failed to load users"
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    /* =========================
       SEARCH USERS
    ========================= */

    const filteredUsers = users.filter((user) => {

        const searchText = search.toLowerCase().trim();

        if (!searchText) {
            return true;
        }

        return (
            user.employeeId?.toLowerCase().includes(searchText) ||
            user.name?.toLowerCase().includes(searchText) ||
            user.email?.toLowerCase().includes(searchText) ||
            user.role?.toLowerCase().includes(searchText)
        );
    });

    /* =========================
       OPEN RESET PASSWORD
    ========================= */

    const openResetPassword = (user) => {
        setSelectedUser(user);
        setNewPassword("");
        setConfirmPassword("");
    };

    const closeResetPassword = () => {
        setSelectedUser(null);
        setNewPassword("");
        setConfirmPassword("");
    };

    /* =========================
       RESET PASSWORD
    ========================= */

    const handleResetPassword = async () => {

        if (!newPassword) {
            alert("Please enter a new password.");
            return;
        }

        if (newPassword.length < 8) {
            alert("Password must be at least 8 characters.");
            return;
        }

        if (newPassword !== confirmPassword) {
            alert("Passwords do not match.");
            return;
        }

        try {

            setResetting(true);

            const response = await axios.put(
                `http://192.168.1.19:5000/api/auth/users/${selectedUser.id}/reset-password`,
                {
                    newPassword
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            alert(
                response.data.message ||
                "Password reset successfully."
            );

            closeResetPassword();

        } catch (error) {

            console.error(
                "Reset password error:",
                error
            );

            alert(
                error.response?.data?.message ||
                "Failed to reset password."
            );

        } finally {
            setResetting(false);
        }
    };

    if (loading) {
        return (
            <div style={{ padding: "30px" }}>
                Loading users...
            </div>
        );
    }

    return (
        <div style={{ padding: "30px" }}>

            {/* =========================
                HEADER
            ========================= */}

            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "20px"
                }}
            >

                <div>
                    <h2 style={{ margin: 0 }}>
                        User Management
                    </h2>

                    <p
                        style={{
                            marginTop: "6px",
                            color: "#666"
                        }}
                    >
                        Manage user accounts and passwords
                    </p>
                </div>

                {/* SEARCH */}

                <div
                    style={{
                        position: "relative",
                        width: "350px"
                    }}
                >

                    <span
                        style={{
                            position: "absolute",
                            left: "12px",
                            top: "50%",
                            transform: "translateY(-50%)",
                            color: "#777",
                            fontSize: "16px"
                        }}
                    >
                        🔍
                    </span>

                    <input
                        type="text"
                        value={search}
                        onChange={(e) =>
                            setSearch(e.target.value)
                        }
                        placeholder="Search Employee ID, Name, Email..."
                        style={{
                            width: "100%",
                            padding: "11px 40px",
                            border: "1px solid #d1d5db",
                            borderRadius: "7px",
                            fontSize: "14px",
                            outline: "none",
                            boxSizing: "border-box"
                        }}
                    />

                    {search && (
                        <button
                            onClick={() => setSearch("")}
                            style={{
                                position: "absolute",
                                right: "10px",
                                top: "50%",
                                transform: "translateY(-50%)",
                                border: "none",
                                background: "transparent",
                                cursor: "pointer",
                                fontSize: "16px",
                                color: "#777"
                            }}
                        >
                            ×
                        </button>
                    )}

                </div>

            </div>

            {/* =========================
                USER TABLE
            ========================= */}

            <div
                style={{
                    background: "#fff",
                    borderRadius: "8px",
                    padding: "20px",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.08)"
                }}
            >

                {/* RESULT COUNT */}

                <div
                    style={{
                        marginBottom: "15px",
                        color: "#666",
                        fontSize: "14px"
                    }}
                >
                    Showing{" "}
                    <strong>
                        {filteredUsers.length}
                    </strong>{" "}
                    of{" "}
                    <strong>
                        {users.length}
                    </strong>{" "}
                    users
                </div>

                <table
                    style={{
                        width: "100%",
                        borderCollapse: "collapse"
                    }}
                >

                    <thead>
                        <tr>
                            <th style={thStyle}>
                                Employee ID
                            </th>

                            <th style={thStyle}>
                                Name
                            </th>

                            <th style={thStyle}>
                                Email
                            </th>

                            <th style={thStyle}>
                                Role
                            </th>

                            <th style={thStyle}>
                                Action
                            </th>
                        </tr>
                    </thead>

                    <tbody>

                        {filteredUsers.length === 0 ? (

                            <tr>
                                <td
                                    colSpan="5"
                                    style={{
                                        textAlign: "center",
                                        padding: "30px",
                                        color: "#777"
                                    }}
                                >
                                    No users found
                                </td>
                            </tr>

                        ) : (

                            filteredUsers.map((user) => (

                                <tr key={user.id}>

                                    <td style={tdStyle}>
                                        {user.employeeId || "-"}
                                    </td>

                                    <td style={tdStyle}>
                                        {user.name}
                                    </td>

                                    <td style={tdStyle}>
                                        {user.email}
                                    </td>

                                    <td style={tdStyle}>
                                        {user.role}
                                    </td>

                                    <td style={tdStyle}>

                                        <button
                                            onClick={() =>
                                                openResetPassword(user)
                                            }
                                            style={resetButtonStyle}
                                        >
                                            Reset Password
                                        </button>

                                    </td>

                                </tr>

                            ))

                        )}

                    </tbody>

                </table>

            </div>

            {/* =========================
                RESET PASSWORD MODAL
            ========================= */}

            {selectedUser && (

                <div style={overlayStyle}>

                    <div style={modalStyle}>

                        <h3>
                            Reset User Password
                        </h3>

                        <p>
                            User:
                            <strong>
                                {" "}
                                {selectedUser.name}
                            </strong>
                        </p>

                        <p>
                            Employee ID:
                            <strong>
                                {" "}
                                {selectedUser.employeeId}
                            </strong>
                        </p>

                        <label>
                            New Password
                        </label>

                        <input
                            type="password"
                            value={newPassword}
                            onChange={(e) =>
                                setNewPassword(e.target.value)
                            }
                            placeholder="Enter new password"
                            style={inputStyle}
                        />

                        <label>
                            Confirm Password
                        </label>

                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) =>
                                setConfirmPassword(e.target.value)
                            }
                            placeholder="Confirm new password"
                            style={inputStyle}
                        />

                        <div
                            style={{
                                display: "flex",
                                gap: "10px",
                                marginTop: "20px"
                            }}
                        >

                            <button
                                onClick={closeResetPassword}
                                disabled={resetting}
                                style={cancelButtonStyle}
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleResetPassword}
                                disabled={resetting}
                                style={saveButtonStyle}
                            >
                                {resetting
                                    ? "Resetting..."
                                    : "Reset Password"}
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>
    );
};


/* =========================
   STYLES
========================= */

const thStyle = {
    textAlign: "left",
    padding: "12px",
    borderBottom: "1px solid #ddd"
};

const tdStyle = {
    padding: "12px",
    borderBottom: "1px solid #eee"
};

const resetButtonStyle = {
    background: "#dc2626",
    color: "#fff",
    border: "none",
    padding: "8px 14px",
    borderRadius: "5px",
    cursor: "pointer"
};

const overlayStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(0,0,0,0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000
};

const modalStyle = {
    background: "#fff",
    padding: "25px",
    borderRadius: "10px",
    width: "400px",
    maxWidth: "90%"
};

const inputStyle = {
    width: "100%",
    padding: "10px",
    marginTop: "7px",
    marginBottom: "15px",
    border: "1px solid #ccc",
    borderRadius: "5px",
    boxSizing: "border-box"
};

const cancelButtonStyle = {
    flex: 1,
    padding: "10px",
    border: "1px solid #ccc",
    background: "#fff",
    borderRadius: "5px",
    cursor: "pointer"
};

const saveButtonStyle = {
    flex: 1,
    padding: "10px",
    border: "none",
    background: "#2563eb",
    color: "#fff",
    borderRadius: "5px",
    cursor: "pointer"
};

export default Users;