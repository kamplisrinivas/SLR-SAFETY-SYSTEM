import { useState } from "react";
import axios from "axios";
import "./Login.css"; // 👈 add this
import safetyImg from "../utils/aus.jpg";
import logo from "../utils/new_one.png";

export default function Login() {
  //const [email, setEmail] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);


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
      const res = await axios.post("http://192.168.1.19:5000/api/auth/login", {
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
        
        <div className="login-logo">
  <img src={logo} alt="Digi-Raksha Logo" />
</div>

<h2>
  <span className="app-icon">
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path
        d="M32 6
          L51 13
          V29
          C51 42 43 51 32 57
          C21 51 13 42 13 29
          V13
          Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinejoin="round"
      />

      <path
        d="M10 39
          C14 35 18 34 22 37
          L29 42
          C31 44 34 44 36 42
          L43 36
          C46 34 50 36 52 39
          C53 41 52 44 50 46
          L40 54
          C35 58 29 58 24 55
          L12 47
          C8 45 7 42 10 39Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </span>

  Digi-Raksha
</h2>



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

            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>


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