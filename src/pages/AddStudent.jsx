
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { get, set } from "../utils/localStorage";
import { toast, ToastContainer } from "react-toastify";
import Swal from "sweetalert2";
import "react-toastify/dist/ReactToastify.css";
import { User, Mail, Phone, BookOpen } from "lucide-react";

export default function AddStudent() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    studentId: "",
    email: "",
    phone: "",
    course: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    if (!form.firstName || !form.lastName || !form.email) {
      toast.error("Please fill required fields");
      setLoading(false);
      return;
    }

    const students = get("students");

    // Student ID check
    const alreadyExists = students.some(
      (student) => student.studentId === form.studentId.trim()
    );

    if (form.studentId.trim() && alreadyExists) {
      toast.error("Student ID already exists - use a different one");
      setLoading(false);
      return;
    }

    // New student ki vaja se id ban rhi ha 
    const newStudent = {
      //...form matlab ha ki new data bana ga to uss me new id bane gi data.now phale data ko pachan ne ka lia 
      ...form,
      id: Date.now().toString(),
      studentId: form.studentId.trim(),
    };

    // Save student
    set("students", [...students, newStudent]);

    Swal.fire({
      title: "Success!",
      text: `${form.firstName} ${form.lastName} has been added successfully!`,
      icon: "success",
      confirmButtonColor: "#0d3b38",
      background: "#ffffff",
      color: "#0a2b2a",
    }).then(() => navigate("/students"));

    setLoading(false);
  };

  const inputClass =
    "w-full px-4 py-3 rounded-xl glass-input text-sm transition";

  return (
    <div className="max-w-2xl mx-auto">
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={true}
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />

      <div className="glass-card rounded-2xl p-6 md:p-8">
        <h1 className="text-3xl font-semibold tracking-tight text-ink-950 mb-2">
          Add New Student
        </h1>
        <p className="text-slate-500 mb-8">
          Fill in the information below to register a new student
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* First Name */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                First Name *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  name="firstName"
                  value={form.firstName}
                  onChange={handleChange}
                  placeholder="John"
                  required
                  className={`pl-10 ${inputClass}`}
                />
              </div>
            </div>

            {/* Last Name */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Last Name *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  name="lastName"
                  value={form.lastName}
                  onChange={handleChange}
                  placeholder="Doe"
                  required
                  className={`pl-10 ${inputClass}`}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Student ID */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Student ID
              </label>
              <input
                type="text"
                name="studentId"
                value={form.studentId}
                onChange={handleChange}
                placeholder="STU-2026-001"
                className={inputClass}
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Email *
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="student@example.com"
                  required
                  className={`pl-10 ${inputClass}`}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Phone
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+91 90000 00000"
                  className={`pl-10 ${inputClass}`}
                />
              </div>
            </div>

            {/* Course */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Course
              </label>
              <div className="relative">
                <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <select
                  name="course"
                  value={form.course}
                  onChange={handleChange}
                  className={`pl-10 ${inputClass}`}
                >
                  <option value="">Select course</option>
                  <option value="MERN Stack">MERN Stack</option>
                  <option value="Frontend">Frontend</option>
                  <option value="Backend">Backend</option>
                  <option value="Data Science">Data Science</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-6 border-t border-mist-200">
            <button
              type="button"
              onClick={() => navigate("/students")}
              className="flex-1 px-6 py-3 rounded-xl border border-mist-200 bg-mist-50 text-slate-600 font-medium hover:bg-mist-100 hover:text-ink-950 transition"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 rounded-xl bg-accent-500 text-white font-semibold hover:bg-accent-400 hover:shadow-[0_14px_28px_-16px_rgba(13,59,56,0.85)] transition disabled:opacity-50"
            >
              {loading ? "Adding..." : "Add Student"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
