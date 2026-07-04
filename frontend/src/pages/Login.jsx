import { useState } from "react";
import axios from "axios";
import "./Login.css"; // 👈 add this
import safetyImg from "../utils/safety.jpg";

export default function Login() {
  //const [email, setEmail] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    // if (!email || !password) {
    //   alert("Email & Password required");
    //   return;
    // }

    if (!employeeId || !password) {
  alert("Employee ID & Password required");
  return;
}

    try {
      const res = await axios.post("http://192.168.11.38:5000/api/auth/login", {
  employeeId,
  password,
});
      // const res = await axios.post("http://localhost:5000/api/auth/login", {
      //   email,
      //   password,
      // });

      localStorage.setItem("token", res.data.token);
localStorage.setItem("user", JSON.stringify(res.data.user));

if (res.data.user.mustChangePassword) {
  window.location.href = "/change-password";
} else {
  window.location.href = "/dashboard";
}
    } catch (err) {
      alert(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="login-container">

      {/* LEFT SIDE FORM */}
      <div className="login-left">
        <div className="login-box">
          <h2>Welcome Back!</h2>
          <p>Please login to your account</p>

          <form onSubmit={handleLogin}>
            {/* <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            /> */}

            <input
  type="text"
  placeholder="Employee ID"
  value={employeeId}
  onChange={(e) => setEmployeeId(e.target.value)}
/>

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <div className="login-options">
              <label>
                <input type="checkbox" /> Remember me
              </label>
              <a href="#">Forgot password?</a>
            </div>

            <button type="submit" className="login-btn">
              Login
            </button>

            <button type="button" className="create-btn">
              Create Account
            </button>
          </form>
        </div>
      </div>

      {/* RIGHT SIDE IMAGE */}
      {/* RIGHT SIDE IMAGE */}
<div className="login-right">
  <div className="overlay"></div>
  <img src={safetyImg} alt="login visual" />
</div>

    </div>
  );
}