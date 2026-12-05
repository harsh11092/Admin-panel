import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { get, set } from "../utils/localStorage";
import { toast, ToastContainer } from "react-toastify";
import Swal from "sweetalert2";
import "react-toastify/dist/ReactToastify.css";
import { BookOpen, Layers, Clock, DollarSign } from "lucide-react";

export default function EditCourse() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);

  // Purana course form me bhar do
  const [form, setForm] = useState(() => {
    const course = get("courses").find((item) => item.id === id);
    return course ? { ...course, status: course.status || "Active" } : null;
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    if (
      !form.courseName ||
      !form.courseCode ||
      !form.category ||
      !form.level ||
      !form.duration ||
      !form.fee
    ) {
      toast.error("Please fill required fields");
      setLoading(false);
      return;
    }

    const courses = get("courses");
    const index = courses.findIndex((course) => course.id === id);

    if (index === -1) {
      toast.error("Course not found");
      setLoading(false);
      return;
    }

    // Course code duplicate check (khud ko chhod kar)
    const courseCode = form.courseCode.trim().toLowerCase();
    const alreadyExists = courses.some(
      (course, i) => i !== index && course.courseCode.toLowerCase() === courseCode
    );

    if (alreadyExists) {
      toast.error("Course code already exists - use a different one");
      setLoading(false);
      return;
    }

    // Purani values ke upar naye form ki values merge karo
    courses[index] = {
      ...courses[index],
      ...form,
      courseCode: form.courseCode.trim(),
      duration: Number(form.duration),
      fee: Number(form.fee),
    };

    set("courses", courses);

    Swal.fire({
      title: "Updated!",
      text: `${courses[index].courseName} has been updated successfully!`,
      icon: "success",
      confirmButtonColor: "#0d3b38",
      background: "#ffffff",
      color: "#0a2b2a",
    }).then(() => navigate("/courses"));

    setLoading(false);
  };

  const inputClass =
    "w-full px-4 py-3 rounded-xl glass-input text-sm transition";

  // Course na mile to simple message
  if (!form) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="glass-card rounded-2xl p-12 text-center">
          <p className="text-slate-600 mb-4 font-medium">Course not found</p>
          <button
            onClick={() => navigate("/courses")}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent-500 text-white text-sm font-semibold transition hover:bg-accent-400"
          >
            Back to Courses
          </button>
        </div>
      </div>
    );
  }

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
          Edit Course
        </h1>
        <p className="text-slate-500 mb-8">
          Update the details of {form.courseName}
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Course Name */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Course Name *
              </label>
              <div className="relative">
                <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  name="courseName"
                  value={form.courseName}
                  onChange={handleChange}
                  placeholder="Full Stack Development"
                  required
                  className={`pl-10 ${inputClass}`}
                />
              </div>
            </div>

            {/* Course Code */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Course Code *
              </label>
              <input
                type="text"
                name="courseCode"
                value={form.courseCode}
                onChange={handleChange}
                placeholder="FSD-101"
                required
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Category *
              </label>
              <div className="relative">
                <Layers className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                  className={`pl-10 ${inputClass}`}
                >
                  <option value="">Select category</option>
                  <option value="Software Development"> Software Development</option>
                  <option value="Web-Development">Web-Development</option>
                  <option value="Data Analytics">Data Analytics</option>
                  <option value="Digital Marketing">Digital Marketing</option>
                </select>
              </div>
            </div>

            {/* Level */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Level *
              </label>
              <select
                name="level"
                value={form.level}
                onChange={handleChange}
                required
                className={inputClass}
              >
                <option value="">Select level</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Duration */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Duration *
              </label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="number"
                  name="duration"
                  value={form.duration}
                  onChange={handleChange}
                  placeholder="6"
                  min="1"
                  required
                  className={`pl-10 ${inputClass}`}
                />
              </div>
            </div>

            {/* Fee */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Fee (₹) *
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="number"
                  name="fee"
                  value={form.fee}
                  onChange={handleChange}
                  placeholder="35000"
                  min="0"
                  required
                  className={`pl-10 ${inputClass}`}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Status
              </label>
              <select
                name="status"
                value={form.status || "Active"}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={form.description || ""}
              onChange={handleChange}
              placeholder="Course description..."
              rows="4"
              className={`${inputClass} resize-none`}
            />
          </div>

          <div className="flex gap-3 pt-6 border-t border-mist-200">
            <button
              type="button"
              onClick={() => navigate("/courses")}
              className="flex-1 px-6 py-3 rounded-xl border border-mist-200 bg-mist-50 text-slate-600 font-medium hover:bg-mist-100 hover:text-ink-950 transition"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 rounded-xl bg-accent-500 text-white font-semibold hover:bg-accent-400 hover:shadow-[0_14px_28px_-16px_rgba(13,59,56,0.85)] transition disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
