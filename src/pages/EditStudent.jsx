import { useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { get, set, syncBatchCount, readImageFile } from "../utils/localStorage";
import { toast, ToastContainer } from "react-toastify";
import Swal from "sweetalert2";
import "react-toastify/dist/ReactToastify.css";
import {
  User,
  Mail,
  Phone,
  BookOpen,
  IndianRupee,
  ArrowLeft,
  Camera,
  X,
} from "lucide-react";

export default function EditStudent() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);

  // Student photo upload ke liye
  const photoInputRef = useRef(null);

  const [courses] = useState(() => get("courses"));
  const [batches] = useState(() => get("batches"));

  // Purana data form me bhar do (fees ke sath)
  const [form, setForm] = useState(() => {
    const student = get("students").find((item) => item.id === id);
    return student
      ? {
          ...student,
          fees: student.fees ?? "",
          status: student.status || "Active",
          admissionType: student.admissionType || "New",
          batchId: student.batchId || "",
        }
      : null;
  });

  // Courses page se course names, warna default list
  const courseOptions = courses.length
    ? courses.map((course) => course.courseName)
    : [
        "MERN Stack",
        "Data Analytics",
        "Digital Marketing",
        "Data Science",
        "Software Development",
      ];

  const allCourseOptions =
    form?.course && !courseOptions.includes(form.course)
      ? [...courseOptions, form.course]
      : courseOptions;

  // Sirf selected course ke batches
  const availableBatches = form?.course
    ? batches.filter((batch) => batch.course === form.course)
    : batches;

  const handleChange = (e) => {
    const name = e.target.name;
    const value = e.target.value;

    // Course badle to purani batch selection hata do
    if (name === "course") {
      setForm({ ...form, course: value, batchId: "" });
      return;
    }

    setForm({ ...form, [name]: value });
  };

  // Photo select hone par chhota karke form me rakho
  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file) return;

    try {
      const photo = await readImageFile(file);
      setForm((current) => ({ ...current, photo }));
    } catch {
      toast.error("Photo add nahi ho saki - doosri image try karein");
    }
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
    const index = students.findIndex((student) => student.id === id);

    if (index === -1) {
      toast.error("Student not found");
      setLoading(false);
      return;
    }

    // Student ID duplicate check (khud ko chhod kar)
    const studentId = (form.studentId || "").trim();
    const alreadyExists = students.some(
      (student, i) => i !== index && student.studentId === studentId
    );

    if (studentId && alreadyExists) {
      toast.error("Student ID already exists - use a different one");
      setLoading(false);
      return;
    }

    // Purani values ke upar naye form ki values merge karo
    const oldBatchId = students[index].batchId;

    // Old se New kiya to admission date aaj ki set karo
    const admissionDate =
      form.admissionType === "New" && students[index].admissionType !== "New"
        ? new Date().toISOString()
        : students[index].admissionDate;

    students[index] = {
      ...students[index],
      ...form,
      studentId,
      fees: Number(form.fees) || 0,
      admissionDate,
    };

    set("students", students);

    // Purani aur nayi batch ka count update karo
    syncBatchCount(oldBatchId);
    syncBatchCount(students[index].batchId);

    Swal.fire({
      title: "Updated!",
      text: `${students[index].firstName} ${students[index].lastName}'s details have been updated.`,
      icon: "success",
      confirmButtonColor: "#0d3b38",
      background: "#ffffff",
      color: "#0a2b2a",
    }).then(() => navigate(`/students/${id}`));

    setLoading(false);
  };

  const inputClass =
    "w-full px-4 py-3 rounded-xl glass-input text-sm transition";

  // Student na mile to simple message
  if (!form) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="glass-card rounded-2xl p-12 text-center">
          <p className="text-slate-600 mb-4 font-medium">Student not found</p>
          <button
            onClick={() => navigate("/students")}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent-500 text-white text-sm font-semibold transition hover:bg-accent-400"
          >
            <ArrowLeft size={16} />
            Back to Students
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
          Edit Student
        </h1>
        <p className="text-slate-500 mb-8">
          Update the details of {form.firstName} {form.lastName}
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Student photo */}
          <div className="flex items-center gap-5">
            <div className="relative">
              <div className="w-24 h-24 rounded-full border border-mist-200 bg-mist-50 flex items-center justify-center text-slate-400 overflow-hidden">
                {form.photo ? (
                  <img
                    src={form.photo}
                    alt="Student"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User size={32} />
                )}
              </div>
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                title="Add / change photo"
                className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-accent-500 text-white border-2 border-white hover:bg-accent-400 transition"
              >
                <Camera size={14} />
              </button>
            </div>
            <div>
              <p className="text-sm font-medium text-ink-950">Student Photo</p>
              <p className="text-xs text-slate-400 mt-0.5">
                Optional - JPG ya PNG image
              </p>
              {form.photo && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, photo: "" })}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-rose-500 hover:text-rose-600"
                >
                  <X size={13} />
                  Remove photo
                </button>
              )}
            </div>
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoChange}
            />
          </div>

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
                value={form.studentId || ""}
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
                  value={form.phone || ""}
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
                  value={form.course || ""}
                  onChange={handleChange}
                  className={`pl-10 ${inputClass}`}
                >
                  <option value="">Select course</option>
                  {allCourseOptions.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Admission Type */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Admission Type
              </label>
              <select
                name="admissionType"
                value={form.admissionType || "New"}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="New">New Admission</option>
                <option value="Old">Old Admission</option>
              </select>
            </div>

            {/* Batch */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Batch
              </label>
              <select
                name="batchId"
                value={form.batchId || ""}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="">Select batch</option>
                {availableBatches.map((batch) => (
                  <option key={batch.id} value={batch.id}>
                    {batch.id} — {batch.course}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Fees */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Fees
              </label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="number"
                  name="fees"
                  value={form.fees}
                  onChange={handleChange}
                  placeholder="25000"
                  min="0"
                  className={`pl-10 ${inputClass}`}
                />
              </div>
            </div>

            {/* Gender */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Gender
              </label>
              <select
                name="gender"
                value={form.gender || ""}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>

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

          <div className="flex gap-3 pt-6 border-t border-mist-200">
            <button
              type="button"
              onClick={() => navigate(`/students/${id}`)}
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
