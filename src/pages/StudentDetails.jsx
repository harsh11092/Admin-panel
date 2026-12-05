import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Edit2,
  Mail,
  Phone,
  BookOpen,
  IndianRupee,
  Hash,
  UserRound,
  UserCheck,
  UserX,
  CalendarPlus,
  Layers,
} from "lucide-react";
import Swal from "sweetalert2";
import { get, set, isRecentAdmission } from "../utils/localStorage";

export default function StudentDetails() {
  const navigate = useNavigate();
  const { id } = useParams();

  // localStorage se student dhoondo
  const [students, setStudents] = useState(() => get("students"));
  const student = students.find((item) => item.id === id);

  // Fees ko rupees me dikhane ke liye
  const formatFees = (fees) => {
    const amount = Number(fees) || 0;
    return `₹${amount.toLocaleString("en-IN")}`;
  };

  // Student na mile to simple message
  if (!student) {
    return (
      <div className="max-w-3xl mx-auto">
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

  // Active / Inactive toggle
  const status = student.status || "Active";

  const handleToggleStatus = () => {
    const nextStatus = status === "Active" ? "Inactive" : "Active";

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

  // Details ki rows
  const details = [
    { label: "Student ID", value: student.studentId || "—", icon: Hash },
    { label: "Email", value: student.email || "—", icon: Mail },
    { label: "Phone", value: student.phone || "—", icon: Phone },
    { label: "Gender", value: student.gender || "—", icon: UserRound },
    { label: "Course", value: student.course || "—", icon: BookOpen },
    {
      label: "Admission Type",
      value: isRecentAdmission(student)
        ? "New Admission"
        : student.admissionType === "Old"
        ? "Old Admission"
        : "—",
      icon: CalendarPlus,
    },
    { label: "Batch", value: student.batchId || "—", icon: Layers },
    { label: "Fees", value: formatFees(student.fees), icon: IndianRupee },
    { label: "Status", value: status, icon: UserRound },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <button
          onClick={() => navigate("/students")}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-ink-950 transition"
        >
          <ArrowLeft size={18} />
          Back to Students
        </button>
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <button
            onClick={handleToggleStatus}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-mist-200 bg-white text-sm font-medium text-slate-600 transition hover:bg-mist-100 hover:text-ink-950"
          >
            {status === "Active" ? <UserX size={16} /> : <UserCheck size={16} />}
            {status === "Active" ? "Deactivate" : "Activate"}
          </button>
          <button
            onClick={() => navigate(`/students/${student.id}/edit`)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-accent-500 text-white text-sm font-semibold transition hover:bg-accent-400 hover:shadow-[0_14px_28px_-16px_rgba(13,59,56,0.85)]"
          >
            <Edit2 size={16} />
            Edit Student
          </button>
        </div>
      </div>

      {/* Profile card */}
      <div className="glass-card rounded-2xl p-6 md:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="w-16 h-16 rounded-full bg-accent-500 flex items-center justify-center text-white text-2xl font-bold overflow-hidden">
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
          <div className="flex-1">
            <h1 className="text-2xl font-semibold tracking-tight text-ink-950">
              {student.firstName} {student.lastName}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              ID: {student.studentId || student.id.slice(0, 8)}
            </p>
          </div>
          <span
            className={`inline-block px-3 py-1 rounded-full border text-xs font-medium ${
              status === "Active"
                ? "border-mint-200 bg-mint-100 text-accent-200"
                : "border-mist-300 bg-mist-100 text-slate-500"
            }`}
          >
            {status}
          </span>
        </div>
      </div>

      {/* Student information */}
      <div className="glass-card rounded-2xl p-6 md:p-8">
        <h2 className="text-lg font-semibold text-ink-950 mb-5">
          Student Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {details.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="flex items-start gap-3 rounded-xl border border-mist-200 bg-mist-50 p-4"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-slate-500">
                <Icon size={16} />
              </span>
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                  {label}
                </p>
                <p className="text-sm text-ink-950 mt-1 wrap-break-words">{value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
