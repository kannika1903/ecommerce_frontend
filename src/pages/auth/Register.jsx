import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff, FiLock, FiMail, FiUser } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import "./Register.css";

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const passwordScore = useMemo(() => {
    let score = 0;
    if (form.password.length >= 8) score += 1;
    if (/[A-Z]/.test(form.password)) score += 1;
    if (/[0-9]/.test(form.password)) score += 1;
    return score;
  }, [form.password]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true });
    setError("");

    if (!form.name || !form.email || form.password.length < 6) {
      setError("Please complete all fields with a valid password.");
      return;
    }

    setLoading(true);

    try {
      const data = await register(form);
      if (!data.token) throw new Error(data.message || "Registration failed");
      navigate("/");
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const nameInvalid = touched.name && !form.name;
  const emailInvalid = touched.email && !form.email;
  const passwordInvalid = touched.password && form.password.length < 6;

  return (
    <main className="auth-page register-page">
      <div className="auth-copy">
        <span className="auth-badge">Start shopping</span>
        <h1>Build your account and shop faster next time.</h1>
        <p>
          Create your customer profile to save products, manage orders, and
          keep your checkout details ready.
        </p>
        <div className="auth-highlights">
          <span>Wishlist</span>
          <span>Order history</span>
          <span>Profile control</span>
        </div>
      </div>

      <form className="auth-card" onSubmit={handleSubmit} noValidate>
        <div className="auth-card-header">
          <span>Start shopping</span>
          <h2>Create account</h2>
          <p>Fill in your details to get started.</p>
        </div>

        {error && <p className="auth-error">{error}</p>}

        <label className={`auth-field ${nameInvalid ? "invalid" : ""}`}>
          <span>Full name</span>
          <div>
            <FiUser />
            <input
              type="text"
              name="name"
              placeholder="Enter your name"
              value={form.name}
              onChange={handleChange}
              onBlur={() => setTouched({ ...touched, name: true })}
              required
            />
          </div>
          {nameInvalid && <small>Name is required</small>}
        </label>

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
              placeholder="Minimum 6 characters"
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
          {passwordInvalid && <small>Password must be at least 6 characters</small>}
        </label>

        <div className={`password-meter score-${passwordScore}`}>
          <span />
          <span />
          <span />
        </div>

        <button className="auth-submit" type="submit" disabled={loading}>
          {loading ? "Creating account..." : "Create account"}
        </button>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </main>
  );
}
