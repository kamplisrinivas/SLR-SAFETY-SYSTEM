import { useState } from "react";
import axios from "axios";
import safetyImg from "../utils/safety.jpg";

export default function ChangePassword() {

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      return alert("Please fill all fields");
    }

    if (newPassword !== confirmPassword) {
      return alert("Passwords do not match");
    }

    try {
      const token = localStorage.getItem("token");

      await axios.post(
        "http://192.168.11.38:5000/api/auth/change-password",
        {
          currentPassword,
          newPassword,
          confirmPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // update localStorage so user is no longer forced
      const user = JSON.parse(localStorage.getItem("user"));
      user.mustChangePassword = false;
      localStorage.setItem("user", JSON.stringify(user));

      alert("Password changed successfully");

      window.location.href = "/dashboard";

    } catch (err) {
      alert(err.response?.data?.message || "Failed");
    }
  };

  return (
    <div className="login-container">

      <div className="login-left">

        <div className="login-box">

          <h2>Change Password</h2>
          <p>Please change your default password</p>

          <form onSubmit={handleSubmit}>

            <input
              type="password"
              placeholder="Current Password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />

            <input
              type="password"
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />

            <input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <button className="login-btn">
              Change Password
            </button>

          </form>

        </div>

      </div>

      <div className="login-right">
        <img src={safetyImg} alt="safety" />
      </div>

    </div>
  );
}