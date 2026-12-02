
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Trash2, Edit2, X, ChevronLeft, ChevronRight } from "lucide-react";
import { get, set } from "../utils/localStorage";
import { ToastContainer, toast } from "react-toastify";
import Swal from "sweetalert2";
import "react-toastify/dist/ReactToastify.css";

export default function Students() {
  const navigate = useNavigate();

  // LocalStorage se students ka data lena
  const [students, setStudents] = useState(() => get("students"));

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  // Loading animation
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

  // Delete Student
  const handleDelete = (id, name) => {
    Swal.fire({
      title: "Delete Student?",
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
        const updatedStudents = students.filter(
          (student) => student.id !== id
        );

        set("students", updatedStudents);
        setStudents(updatedStudents);

        toast.success("Student deleted successfully!");
      }
    });
  };

  // Edit start
  const handleEditStart = (student) => {
    setEditingId(student.id);
    setEditForm(student);
  };

  // Edit cancel
  const handleEditCancel = () => {
    setEditingId(null);
    setEditForm({});
  };

  // Edit form change
  const handleEditChange = (e) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value,
    });
  };

  // Save edited student
  const handleEditSave = (id) => {
    if (!editForm.firstName || !editForm.lastName || !editForm.email) {
      toast.error("Please fill required fields");
      return;
    }

    const updatedStudents = students.map((student) =>
      student.id === id ? { ...student, ...editForm } : student
    );

    set("students", updatedStudents);
    setStudents(updatedStudents);

    setEditingId(null);
    setEditForm({});

    toast.success("Student updated successfully!");
  };

  // Search filter
  const filteredStudents = students.filter((s) =>
    `${s.firstName} ${s.lastName} ${s.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredStudents.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;

  const paginatedStudents = filteredStudents.slice(
    startIndex,
    startIndex + pageSize
  );

  const visiblePages = Array.from(
    { length: totalPages },
    (_, i) => i + 1
  ).filter((number) => Math.abs(number - currentPage) <= 2);

  const goToPage = (number) => {
    setPage(Math.min(Math.max(1, number), totalPages));
    setEditingId(null);
  };

  const editInputClass =
    "w-full px-2 py-1 rounded-lg glass-input text-sm transition";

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
          <p className="text-slate-500 font-medium">Loading students...</p>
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
          <h1 className="text-3xl font-semibold tracking-tight text-ink-950">
            Students
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Track and manage all student records
          </p>
        </div>
        <button
          onClick={() => navigate("/students/add")}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent-500 text-white text-sm font-semibold transition hover:bg-accent-400 hover:shadow-[0_14px_28px_-16px_rgba(13,59,56,0.85)]"
        >
          <Plus size={18} />
          Add Student
        </button>
      </div>

      {/* Search Bar */}
      <div className="glass-card rounded-2xl p-4">
        <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl glass-input transition">
          <Search size={18} className="text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name or email..."
            className="flex-1 bg-transparent outline-none text-ink-950 placeholder-slate-400 text-sm"
          />
        </div>
      </div>

      {/* Table */}
      {filteredStudents.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full border border-mist-200 bg-mist-50 mb-4">
            <Search size={32} className="text-slate-400" />
          </div>
          <p className="text-slate-600 mb-4 font-medium">No students found</p>
          <button
            onClick={() => navigate("/students/add")}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent-500 text-white text-sm font-semibold transition hover:bg-accent-400"
          >
            <Plus size={16} />
            Add First Student
          </button>
        </div>
      ) : (
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-mist-200 bg-mist-50">
                  <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-400">Name</th>
                  <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-400">Email</th>
                  <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-400">Course</th>
                  <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-400">Status</th>
                  <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedStudents.map((student) => (
                  <tr key={student.id} className="border-b border-mist-200/70 hover:bg-mist-50 transition">
                    {editingId === student.id ? (
                      <>
                        <td className="py-4 px-6">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              name="firstName"
                              value={editForm.firstName}
                              onChange={handleEditChange}
                              className={editInputClass}
                              placeholder="First name"
                            />
                            <input
                              type="text"
                              name="lastName"
                              value={editForm.lastName}
                              onChange={handleEditChange}
                              className={editInputClass}
                              placeholder="Last name"
                            />
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <input
                            type="email"
                            name="email"
                            value={editForm.email}
                            onChange={handleEditChange}
                            className={editInputClass}
                            placeholder="Email"
                          />
                        </td>
                        <td className="py-4 px-6">
                          <select
                            name="course"
                            value={editForm.course || ""}
                            onChange={handleEditChange}
                            className={editInputClass}
                          >
                            <option value="">Select course</option>
                            <option value="MERN Stack">MERN Stack</option>
                            <option value="Frontend">Frontend</option>
                            <option value="Backend">Backend</option>
                            <option value="Data Science">Data Science</option>
                          </select>
                        </td>
                        <td className="py-4 px-6">
                          <span className="inline-block px-3 py-1 rounded-full border border-mint-200 bg-mint-100 text-accent-200 text-xs font-medium">
                            Active
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleEditSave(student.id)}
                              className="px-3 py-1.5 rounded-lg bg-accent-500 text-white text-xs font-semibold hover:bg-accent-400 transition"
                            >
                              Save
                            </button>
                            <button
                              onClick={handleEditCancel}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-accent-500 flex items-center justify-center text-white text-sm font-bold">
                              {student.firstName?.[0]?.toUpperCase() || "S"}
                            </div>
                            <div>
                              <p className="font-medium text-ink-950">
                                {student.firstName} {student.lastName}
                              </p>
                              <p className="text-xs text-slate-400">
                                ID: {student.id.slice(0, 8)}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-slate-500 text-sm">
                          {student.email}
                        </td>
                        <td className="py-4 px-6 text-slate-500 text-sm">
                          {student.course || "—"}
                        </td>
                        <td className="py-4 px-6">
                          <span className="inline-block px-3 py-1 rounded-full border border-mint-200 bg-mint-100 text-accent-200 text-xs font-medium">
                            Active
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleEditStart(student)}
                              className="p-2 rounded-lg text-slate-400 hover:text-accent-300 hover:bg-mist-100 transition"
                              title="Edit"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              onClick={() =>
                                handleDelete(
                                  student.id,
                                  `${student.firstName} ${student.lastName}`
                                )
                              }
                              className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition"
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div className="border-t border-mist-200 bg-mist-50 px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-sm text-slate-500">
              Showing{" "}
              <span className="font-semibold text-ink-950">
                {filteredStudents.length === 0 ? 0 : startIndex + 1}-
                {Math.min(startIndex + pageSize, filteredStudents.length)}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-ink-950">
                {filteredStudents.length}
              </span>{" "}
              students
            </p>

            <div className="flex items-center gap-3">
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                aria-label="Rows per page"
                className="rounded-lg glass-input px-2.5 py-1.5 text-xs"
              >
                {[5, 10, 20, 50].map((size) => (
                  <option key={size} value={size}>
                    {size} / page
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-mist-200 bg-white text-xs text-slate-600 hover:bg-mist-100 hover:text-ink-950 transition disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={14} />
                  Prev
                </button>

                {visiblePages.map((number) => (
                  <button
                    key={number}
                    type="button"
                    onClick={() => goToPage(number)}
                    className={`h-8 min-w-8 px-2 rounded-lg border text-xs font-medium transition ${
                      number === currentPage
                        ? "border-accent-500 bg-accent-500 text-white"
                        : "border-mist-200 bg-white text-slate-600 hover:bg-mist-100 hover:text-ink-950"
                    }`}
                  >
                    {number}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-mist-200 bg-white text-xs text-slate-600 hover:bg-mist-100 hover:text-ink-950 transition disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
