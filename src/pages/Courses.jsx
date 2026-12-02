
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2, BookOpen, IndianRupee, Clock } from "lucide-react";
import { get, set } from "../utils/localStorage";
import { toast, ToastContainer } from "react-toastify";
import Swal from "sweetalert2";
import "react-toastify/dist/ReactToastify.css";

export default function Courses() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState(() => get("courses"));
  const [loading, setLoading] = useState(true);

  // Sirf loading animation ke liye
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

  const handleDelete = (id, name) => {
    Swal.fire({
      title: "Delete Course?",
      text: `Are you sure you want to delete ${name}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#b23b52",
      cancelButtonColor: "#6b7d7b",
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
      background: "#ffffff",
      color: "#0a2b2a",
    }).then((result) => {
      if (result.isConfirmed) {
        const updatedCourses = courses.filter(
          (course) => course.id !== id
        );

        set("courses", updatedCourses);
        setCourses(updatedCourses);

        toast.success("Course deleted successfully!");
      }
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 mb-4">
            <div className="relative w-12 h-12">
              <div className="absolute inset-0 rounded-full border-4 border-mist-200"></div>
              <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-accent-500 border-r-accent-500 animate-spin"></div>
            </div>
          </div>
          <p className="text-slate-500 font-medium">Loading courses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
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

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-ink-950">Courses</h1>
          <p className="text-sm text-slate-500 mt-1">Manage and organize all courses</p>
        </div>
        <button
          onClick={() => navigate("/courses/add")}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent-500 text-white text-sm font-semibold transition hover:bg-accent-400 hover:shadow-[0_14px_28px_-16px_rgba(13,59,56,0.85)]"
        >
          <Plus size={18} />
          Add Course
        </button>
      </div>

      {courses.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full border border-mist-200 bg-mist-50 mb-4">
            <BookOpen size={32} className="text-slate-400" />
          </div>
          <p className="text-slate-600 mb-4 font-medium">No courses yet</p>
          <button
            onClick={() => navigate("/courses/add")}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent-500 text-white text-sm font-semibold transition hover:bg-accent-400"
          >
            <Plus size={16} />
            Create First Course
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div
              key={course.id}
              className="glass-card rounded-2xl p-6 transition hover:border-accent-500/25 group"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <div className="inline-flex items-center gap-2 mb-2">
                    <span className="px-3 py-1 rounded-full border border-aqua-200 bg-aqua-100 text-accent-200 text-xs font-semibold">
                      {course.category}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-ink-950 transition">
                    {course.courseName}
                  </h3>
                </div>
                <button
                  onClick={() => handleDelete(course.id, course.courseName)}
                  className="p-2 rounded-lg text-slate-500 hover:text-rose-500 hover:bg-rose-50 transition opacity-0 group-hover:opacity-100"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              <div className="space-y-3 text-sm mb-4 pb-4 border-b border-mist-200">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Level:</span>
                  <span className="font-medium text-ink-950">{course.level}</span>
                </div>
                <div className="flex items-center gap-2 justify-between">
                  <div className="flex items-center gap-2 text-slate-500">
                    <Clock size={16} />
                    Duration:
                  </div>
                  <span className="font-medium text-ink-950">
                    {course.duration} {course.durationType}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-slate-500 text-sm">Fee:</span>
                <div className="flex items-center gap-1">
                  <IndianRupee size={18} className="text-accent-300" />
                  <span className="text-xl font-semibold text-accent-200">
                    {course.fee}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
