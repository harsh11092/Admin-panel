import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Edit2, Trash2, Plus } from "lucide-react";
import Swal from "sweetalert2";
import { get, set, syncBatchCount, isRecentAdmission } from "../utils/localStorage";

export default function CourseDetails() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [courses] = useState(() => get("courses"));
  const course = courses.find((item) => item.id === id);

  const [students, setStudents] = useState(() => get("students"));

  const formatFees = (fees) => {
    const amount = Number(fees) || 0;
    return `₹${amount.toLocaleString("en-IN")}`;
  };

  // Course na mile to simple message
  if (!course) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="glass-card rounded-2xl p-12 text-center">
          <p className="text-slate-600 mb-4 font-medium">Course not found</p>
          <button
            onClick={() => navigate("/courses")}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent-500 text-white text-sm font-semibold transition hover:bg-accent-400"
          >
            <ArrowLeft size={16} />
            Back to Courses
          </button>
        </div>
      </div>
    );
  }

  const courseStatus = course.status || "Active";

  // Is course ke students
  const courseStudents = students.filter(
    (student) => student.course === course.courseName
  );

  // Admission ka label - sirf 3 din tak "New Admission"
  const renderAdmissionBadge = (student) => {
    if (isRecentAdmission(student)) {
      return (
        <span className="inline-block px-3 py-1 rounded-full border border-aqua-200 bg-aqua-100 text-accent-200 text-xs font-medium">
          New Admission
        </span>
      );
    }

    if (student.admissionType === "Old") {
      return (
        <span className="inline-block px-3 py-1 rounded-full border border-lilac-200 bg-lilac-100 text-accent-200 text-xs font-medium">
          Old Admission
        </span>
      );
    }

    return <span className="text-xs text-slate-400">—</span>;
  };

  // Student active / inactive toggle
  const handleToggleStudentStatus = (student) => {
    const nextStatus =
      (student.status || "Active") === "Active" ? "Inactive" : "Active";

    const updatedStudents = students.map((item) =>
      item.id === student.id ? { ...item, status: nextStatus } : item
    );

    set("students", updatedStudents);
    setStudents(updatedStudents);

    Swal.fire({
      toast: true,
      position: "top-end",
      icon: "success",
      title: `Student marked as ${nextStatus}`,
      showConfirmButton: false,
      timer: 1800,
      timerProgressBar: true,
    });
  };

  // Student delete
  const handleDeleteStudent = (student) => {
    Swal.fire({
      title: "Delete Student?",
      text: `Are you sure you want to delete ${student.firstName} ${student.lastName}?`,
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
          (item) => item.id !== student.id
        );

        set("students", updatedStudents);
        setStudents(updatedStudents);

        // Batch ka count bhi update karo
        syncBatchCount(student.batchId);

        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: "Student deleted successfully!",
          showConfirmButton: false,
          timer: 1800,
          timerProgressBar: true,
        });
      }
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <button
          onClick={() => navigate("/courses")}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-ink-950 transition"
        >
          <ArrowLeft size={18} />
          Back to Courses
        </button>
        <button
          onClick={() => navigate(`/courses/${course.id}/edit`)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-accent-500 text-white text-sm font-semibold transition hover:bg-accent-400 hover:shadow-[0_14px_28px_-16px_rgba(13,59,56,0.85)]"
        >
          <Edit2 size={16} />
          Edit Course
        </button>
      </div>

      {/* Course info */}
      <div className="glass-card rounded-2xl p-6 md:p-8">
        <div className="flex items-center gap-2 mb-2">
          <span className="px-3 py-1 rounded-full border border-aqua-200 bg-aqua-100 text-accent-200 text-xs font-semibold">
            {course.category}
          </span>
          <span
            className={`px-3 py-1 rounded-full border text-xs font-medium ${
              courseStatus === "Active"
                ? "border-mint-200 bg-mint-100 text-accent-200"
                : "border-mist-300 bg-mist-100 text-slate-500"
            }`}
          >
            {courseStatus}
          </span>
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-ink-950">
          {course.courseName}
        </h1>
        <p className="text-sm text-slate-500 mt-1">Code: {course.courseCode}</p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <div className="rounded-xl border border-mist-200 bg-mist-50 p-4">
            <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
              Level
            </p>
            <p className="text-sm text-ink-950 mt-1">{course.level}</p>
          </div>
          <div className="rounded-xl border border-mist-200 bg-mist-50 p-4">
            <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
              Duration
            </p>
            <p className="text-sm text-ink-950 mt-1">
              {course.duration} {course.durationType}
            </p>
          </div>
          <div className="rounded-xl border border-mist-200 bg-mist-50 p-4">
            <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
              Fee
            </p>
            <p className="text-sm text-ink-950 mt-1">{formatFees(course.fee)}</p>
          </div>
          <div className="rounded-xl border border-mist-200 bg-mist-50 p-4">
            <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
              Students
            </p>
            <p className="text-sm text-ink-950 mt-1">{courseStudents.length}</p>
          </div>
        </div>
      </div>

      {/* Students of this course */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-mist-200 bg-mist-50 flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-ink-950">
            Students in this course
          </h2>
          <span className="text-sm text-slate-500">
            {courseStudents.length} student{courseStudents.length === 1 ? "" : "s"}
          </span>
        </div>

        {courseStudents.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-slate-600 mb-4 font-medium">
              No students enrolled in this course yet
            </p>
            <button
              onClick={() => navigate("/students/add")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent-500 text-white text-sm font-semibold transition hover:bg-accent-400"
            >
              <Plus size={16} />
              Add Student
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-mist-200 bg-mist-50">
                  <th className="text-left py-3 px-6 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Student
                  </th>
                  <th className="text-left py-3 px-6 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Admission
                  </th>
                  <th className="text-left py-3 px-6 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Batch
                  </th>
                  <th className="text-left py-3 px-6 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Status
                  </th>
                  <th className="text-left py-3 px-6 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {courseStudents.map((student) => (
                  <tr
                    key={student.id}
                    className="border-b border-mist-200/70 hover:bg-mist-50 transition"
                  >
                    <td className="py-3 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-accent-500 flex items-center justify-center text-white text-xs font-bold overflow-hidden shrink-0">
                          {student.photo ? (
                            <img
                              src={student.photo}
                              alt={student.firstName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            student.firstName?.[0]?.toUpperCase() || "S"
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-ink-950 text-sm">
                            {student.firstName} {student.lastName}
                          </p>
                          <p className="text-xs text-slate-400">
                            ID: {student.studentId || student.id.slice(0, 8)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-6">
                      {renderAdmissionBadge(student)}
                    </td>
                    <td className="py-3 px-6 text-slate-500 text-sm">
                      {student.batchId || "—"}
                    </td>
                    <td className="py-3 px-6">
                      <button
                        onClick={() => handleToggleStudentStatus(student)}
                        className="inline-flex items-center gap-2"
                        title="Active / Inactive toggle"
                      >
                        <span
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                            (student.status || "Active") === "Active"
                              ? "bg-accent-500"
                              : "bg-mist-300"
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                              (student.status || "Active") === "Active"
                                ? "translate-x-6"
                                : "translate-x-1"
                            }`}
                          />
                        </span>
                        <span className="text-xs font-medium text-slate-500">
                          {student.status || "Active"}
                        </span>
                      </button>
                    </td>
                    <td className="py-3 px-6">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            navigate(`/students/${student.id}/edit`)
                          }
                          className="p-2 rounded-lg text-slate-400 hover:text-accent-300 hover:bg-mist-100 transition"
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteStudent(student)}
                          className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
