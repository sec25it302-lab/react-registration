import { useState } from "react";
import "./App.css";

function App() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    dob: "",
    gender: "",
    department: "",
    year: "",
    rollNumber: "",
    address: "",
    password: "",
    confirmPassword: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("http://localhost:5000/api/students/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          dob: formData.dob,
          gender: formData.gender,
          department: formData.department,
          year: formData.year,
          rollNumber: formData.rollNumber,
          address: formData.address,
          password: formData.password,
          confirmPassword: formData.confirmPassword,
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message === "Email already registered"
            ? result.message
            : "Registration failed. Please try again."
        );
      }

      setFormData({
        name: "",
        email: "",
        phone: "",
        dob: "",
        gender: "",
        department: "",
        year: "",
        rollNumber: "",
        address: "",
        password: "",
        confirmPassword: "",
      });
      setSubmitted(true);
    } catch (error) {
      setErrorMessage(error.message || "Unable to connect to the server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      dob: "",
      gender: "",
      department: "",
      year: "",
      rollNumber: "",
      address: "",
      password: "",
      confirmPassword: "",
    });

    setSubmitted(false);
    setErrorMessage("");
  };

  return (
    <div className="page-container">

      <div className="registration-card">

        <div className="form-header">
          <div className="icon">🎓</div>
          <h1>Student Registration</h1>
          <p>Create your student account</p>
        </div>

        {submitted ? (
          <div className="success-box">
            <div className="success-icon">✓</div>

            <h2>🎉 Registered Successfully!</h2>

            <button
              className="register-again"
              onClick={handleReset}
            >
              Register Another Student
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>

            {errorMessage && <p className="error-message">{errorMessage}</p>}

            {/* Personal Information */}
            <div className="section-title">
              <span>👤</span>
              Personal Information
            </div>

            <div className="form-row">

              <div className="form-group">
                <label>Full Name *</label>

                <input
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email Address *</label>

                <input
                  type="email"
                  name="email"
                  placeholder="example@email.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

            </div>

            <div className="form-row">

              <div className="form-group">
                <label>Phone Number *</label>

                <input
                  type="tel"
                  name="phone"
                  placeholder="Enter your phone number"
                  value={formData.phone}
                  onChange={handleChange}
                  pattern="[0-9]{10}"
                  maxLength="10"
                  required
                />
              </div>

            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Date of Birth *</label>
                <input
                  type="date"
                  name="dob"
                  value={formData.dob}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Gender *</label>
                <select name="gender" value={formData.gender} onChange={handleChange} required>
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Department *</label>
                <input
                  type="text"
                  name="department"
                  placeholder="Enter your department"
                  value={formData.department}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Year *</label>
                <input
                  type="text"
                  name="year"
                  placeholder="e.g. First Year"
                  value={formData.year}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Roll Number *</label>
                <input
                  type="text"
                  name="rollNumber"
                  placeholder="Enter your roll number"
                  value={formData.rollNumber}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Address *</label>
                <textarea
                  name="address"
                  placeholder="Enter your address"
                  value={formData.address}
                  onChange={handleChange}
                  rows="3"
                  required
                />
              </div>
            </div>

            <div className="section-title">
              <span>🔐</span>
              Account Security
            </div>

            <div className="form-row">

              <div className="form-group">
                <label>Password *</label>

                <input
                  type="password"
                  name="password"
                  placeholder="Create password"
                  value={formData.password}
                  onChange={handleChange}
                  minLength="6"
                  required
                />
              </div>

              <div className="form-group">
                <label>Confirm Password *</label>

                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  minLength="6"
                  required
                />
              </div>

            </div>

            <div className="button-group">

              <button
                type="button"
                className="reset-btn"
                onClick={handleReset}
              >
                Reset
              </button>

              <button
                type="submit"
                className="submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Registering..." : "Register"}
              </button>

            </div>

          </form>
        )}

      </div>

      <footer>
        © 2026 Student Registration Portal
      </footer>

    </div>
  );
}

export default App;