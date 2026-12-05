import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { get, set } from "../utils/localStorage";
import { toast, ToastContainer } from "react-toastify";
import Swal from "sweetalert2";
import "react-toastify/dist/ReactToastify.css";
import { Hash, BookOpen, UserRound, Clock, Users, UserPlus } from "lucide-react";

export default function EditBatch() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);

  const [courses] = useState(() => get("courses"));

  // Purana batch form me bhar do
  const [form, setForm] = useState(() => {
    const batch = get("batches").find((item) => item.id === id);
    return batch ? { ...batch } : null;
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    if (!form.course.trim() || !form.trainer.trim()) {
      toast.error("Please fill required fields");
      setLoading(false);
      return;
    }

    if (!form.capacity || Number(form.capacity) <= 0) {
      toast.error("Capacity must be greater than 0");
      setLoading(false);
      return;
    }

    const batches = get("batches");
    const index = batches.findIndex((batch) => batch.id === id);

    if (index === -1) {
      toast.error("Batch not found");
      setLoading(false);
      return;
    }

    // Batch ID same rehti hai, baaki values merge ho jati hain
    batches[index] = {
      ...batches[index],
      ...form,
      capacity: Number(form.capacity),
      students: Number(form.students) || 0,
    };

    set("batches", batches);

    Swal.fire({
      title: "Updated!",
      text: `Batch ${batches[index].id} has been updated successfully!`,
      icon: "success",
      confirmButtonColor: "#0d3b38",
      background: "#ffffff",
      color: "#0a2b2a",
    }).then(() => navigate("/batches"));

    setLoading(false);
  };

  const inputClass =
    "w-full px-4 py-3 rounded-xl glass-input text-sm transition";

  // Batch na mile to simple message
  if (!form) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="glass-card rounded-2xl p-12 text-center">
          <p className="text-slate-600 mb-4 font-medium">Batch not found</p>
          <button
            onClick={() => navigate("/batches")}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent-500 text-white text-sm font-semibold transition hover:bg-accent-400"
          >
            Back to Batches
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
          Edit Batch
        </h1>
        <p className="text-slate-500 mb-8">
          Update the details of batch {form.id}
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Batch ID - change nahi hoti */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Batch ID
              </label>
              <div className="relative">
                <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  value={form.batchId || form.id}
                  disabled
                  className={`pl-10 ${inputClass} opacity-60 cursor-not-allowed`}
                />
              </div>
            </div>

            {/* Course */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Course *
              </label>
              <div className="relative">
                <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  name="course"
                  list="course-options"
                  value={form.course || ""}
                  onChange={handleChange}
                  placeholder="Select or type a course"
                  required
                  className={`pl-10 ${inputClass}`}
                />
                <datalist id="course-options">
                  {courses.map((course) => (
                    <option key={course.id} value={course.courseName} />
                  ))}
                </datalist>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Trainer */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Trainer *
              </label>
              <div className="relative">
                <UserRound className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  name="trainer"
                  value={form.trainer || ""}
                  onChange={handleChange}
                  placeholder="Rahul Sharma"
                  required
                  className={`pl-10 ${inputClass}`}
                />
              </div>
            </div>

            {/* Time */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Time
              </label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  name="time"
                  value={form.time || ""}
                  onChange={handleChange}
                  placeholder="10:00 AM - 12:00 PM"
                  className={`pl-10 ${inputClass}`}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Capacity */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Capacity *
              </label>
              <div className="relative">
                <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="number"
                  name="capacity"
                  value={form.capacity}
                  onChange={handleChange}
                  placeholder="30"
                  min="1"
                  required
                  className={`pl-10 ${inputClass}`}
                />
              </div>
            </div>

            {/* Students Enrolled */}
            <div>
              <label className="block text-sm font-medium text-slate-600 mb-2">
                Students Enrolled
              </label>
              <div className="relative">
                <UserPlus className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="number"
                  name="students"
                  value={form.students ?? 0}
                  onChange={handleChange}
                  placeholder="0"
                  min="0"
                  className={`pl-10 ${inputClass}`}
                />
              </div>
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-2">
              Status
            </label>
            <select
              name="status"
              value={form.status || "Upcoming"}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="Upcoming">Upcoming</option>
              <option value="Ongoing">Ongoing</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="flex gap-3 pt-6 border-t border-mist-200">
            <button
              type="button"
              onClick={() => navigate("/batches")}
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
