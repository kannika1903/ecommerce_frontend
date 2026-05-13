import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff, FiLock, FiMail } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import "./Login.css";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    setError("");
    setLoading(true);

    try {
      const data = await login(form.email, form.password);
      const role = data.user.role;

      if (role === "Admin") navigate("/admin/dashboard");
      else if (role === "Seller") navigate("/seller/dashboard");
      else navigate("/");
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const emailInvalid = touched.email && !form.email;
  const passwordInvalid = touched.password && !form.password;

  return (
    <main className="auth-page login-page">
      <div className="auth-copy">
        <span className="auth-badge">Member access</span>
        <h1>Your cart, wishlist, and orders are waiting.</h1>
        <p>
          Log in to keep shopping, review your saved items, and track every
          order from your account dashboard.
        </p>
        <div className="auth-highlights">
          <span>Secure checkout</span>
          <span>Saved items</span>
          <span>Quick reorder</span>
        </div>
      </div>

      <form className="auth-card" onSubmit={handleSubmit} noValidate>
        <div className="auth-card-header">
          <span>Account Login</span>
          <h2>Sign in</h2>
          <p>Use your registered email and password.</p>
        </div>

        {error && <p className="auth-error">{error}</p>}

        <label className={`auth-field ${emailInvalid ? "invalid" : ""}`}>
          <span>Email address</span>
          <div>
            <FiMail />
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              onBlur={() => setTouched({ ...touched, email: true })}
              required
            />
          </div>
          {emailInvalid && <small>Email is required</small>}
        </label>

        <label className={`auth-field ${passwordInvalid ? "invalid" : ""}`}>
          <span>Password</span>
          <div>
            <FiLock />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              onBlur={() => setTouched({ ...touched, password: true })}
              required
            />
            <button
              type="button"
              className="auth-visibility"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
          {passwordInvalid && <small>Password is required</small>}
        </label>

        <div className="auth-options">
          <label>
            <input type="checkbox" /> Remember me
          </label>
          <Link to="/login">Forgot password?</Link>
        </div>

        <button className="auth-submit" type="submit" disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </button>

        <p className="auth-switch">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </main>
  );
}
