import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiUrl } from "../config/api.js";

/** Login and registration page. */
export default function Login({ setUser }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleModeToggle = () => {
    setIsRegister((prev) => !prev);
    setUsername("");
    setPassword("");
    setError("");
    setSuccess("");
    setShowPassword(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!username.trim() || !password) {
      setError("Username & password are required.");
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = isRegister ? "/api/register" : "/api/login";
      const res = await fetch(apiUrl(endpoint), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = await res.json();

      if (isRegister) {
        if (res.ok && data.success) {
          setSuccess("Registration successful! Please login.");
          setUsername("");
          setPassword("");
          setShowPassword(false);
          setIsRegister(false);
        } else {
          setError(data.message || "Registration failed.");
        }
      } else if (res.ok && data.success) {
        setUser(data.user);
        navigate("/dashboard");
      } else {
        setError(data.message || "Invalid username or password.");
      }
    } catch {
      setError("Server error. Try again later.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex justify-center items-center flex-1 py-16 bg-yellow-50">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-10 rounded-2xl shadow-xl max-w-md w-full border-l-4 border-yellow-500"
      >
        <h2 className="text-3xl font-bold mb-6 text-yellow-600 text-center">
          {isRegister ? "Register" : "Login"}
        </h2>

        {error && <p className="text-red-500 mb-4">{error}</p>}
        {success && <p className="text-green-500 mb-4">{success}</p>}

        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="w-full border border-gray-300 p-3 mb-4 rounded-lg bg-yellow-50 text-gray-800"
          placeholder="Username"
          autoComplete="username"
        />

        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-gray-300 p-3 mb-4 rounded-lg bg-yellow-50 text-gray-800"
            placeholder="Password"
            autoComplete={isRegister ? "new-password" : "current-password"}
          />
          <button
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-3 cursor-pointer"
            onClick={() => setShowPassword((prev) => !prev)}
          >
            {showPassword ? "👁️" : "🙈"}
          </button>
        </div>

        <button
          disabled={submitting}
          className={`w-full py-3 rounded-lg font-bold ${
            submitting
              ? "bg-gray-300 text-gray-600"
              : "bg-gradient-to-r from-yellow-500 to-yellow-400 text-black"
          }`}
        >
          {submitting ? "Please wait..." : isRegister ? "Register" : "Login"}
        </button>

        <p className="text-center mt-4">
          {isRegister ? "Already have an account?" : "New user?"}{" "}
          <span
            className="text-yellow-600 font-bold cursor-pointer"
            onClick={handleModeToggle}
          >
            {isRegister ? "Login" : "Register"}
          </span>
        </p>
      </form>
    </div>
  );
}
