import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Edit2,
  Trash2,
  Database,
  Users,
  Clock,
  UserRound,
  ChevronRight,
  Camera,
} from "lucide-react";
import Swal from "sweetalert2";
import {
  get,
  set,
  syncBatchCount,
  isRecentAdmission,
  readImageFile,
} from "../utils/localStorage";

export default function StudentData() {
  const navigate = useNavigate();

  const [batches] = useState(() => get("batches"));
  const [students, setStudents] = useState(() => get("students"));
  const [admission, setAdmission] = useState("all");
  // Kaunsa batch card selected hai
  const [selectedBatchId, setSelectedBatchId] = useState(null);

  // Student photo upload ke liye
  const photoInputRef = useRef(null);
  const [uploadStudentId, setUploadStudentId] = useState(null);

  const batchIds = batches.map((batch) => batch.id);

  // Student kis batch me hai: batch id se, warna course name se
  const isStudentInBatch = (student, batch) => {
    if (student.batchId === batch.id) return true;

    const hasValidBatch = batchIds.includes(student.batchId || "");
    if (hasValidBatch) return false;

    // Bina batch wale student ko us course ke pehle batch me dikhao
    const firstBatchOfCourse = batches.find(
      (item) => item.course === student.course
    );

    return firstBatchOfCourse?.id === batch.id;
  };

  // Admission filter (naya label sirf 3 din tak rehta hai)
  const matchesAdmission = (student) => {
    if (admission === "new") return isRecentAdmission(student);
    if (admission === "old") return !isRecentAdmission(student);
    return true;
  };

  const selectedBatch = batches.find((batch) => batch.id === selectedBatchId);

  // Bina valid batch wale students (jinka course bhi kisi batch se match nahi)
  const unassignedStudents = students.filter(
    (student) =>
      !batchIds.includes(student.batchId || "") &&
      !batches.some((batch) => batch.course === student.course)
  );

  // Selected batch ke students (batch id ya course name ke hisaab se)
  const selectedStudents = students
    .filter((student) => {
      if (selectedBatchId === "unassigned") {
        return unassignedStudents.includes(student);
      }
      if (!selectedBatch) return false;
      return isStudentInBatch(student, selectedBatch);
    })
    .filter(matchesAdmission);

  const unassignedCount = unassignedStudents.length;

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

  // Student photo add / change
  const handlePhotoClick = (studentId) => {
    setUploadStudentId(studentId);

    if (photoInputRef.current) {
      photoInputRef.current.value = "";
      photoInputRef.current.click();
    }
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];

    if (!file || !uploadStudentId) return;

    try {
      const photo = await readImageFile(file);

      const updatedStudents = students.map((student) =>
        student.id === uploadStudentId ? { ...student, photo } : student
      );

      set("students", updatedStudents);
      setStudents(updatedStudents);

      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Student photo updated",
        showConfirmButton: false,
        timer: 1800,
        timerProgressBar: true,
      });
    } catch {
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "error",
        title: "Photo add nahi ho saki",
        showConfirmButton: false,
        timer: 1800,
        timerProgressBar: true,
      });
    } finally {
      setUploadStudentId(null);
    }
  };

  const newCount = students.filter((student) =>
    isRecentAdmission(student)
  ).length;
  const oldCount = students.length - newCount;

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

  const selectedTitle =
    selectedBatchId === "unassigned"
      ? "Unassigned students"
      : selectedBatch
      ? `Batch ${selectedBatch.id}`
      : "";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-ink-950">
            Student Data
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Batch card par click karein, batch aur course ke hisaab se students dikhte hain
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

      {/* Admission filter */}
      <div className="inline-flex rounded-xl border border-mist-200 bg-mist-50 p-1">
        {[
          { key: "all", label: "All", count: students.length },
          { key: "new", label: "New Admission", count: newCount },
          { key: "old", label: "Old Admission", count: oldCount },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setAdmission(tab.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              admission === tab.key
                ? "bg-accent-500 text-white shadow-[0_14px_28px_-18px_rgba(13,59,56,0.85)]"
                : "text-slate-500 hover:text-ink-950"
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {batches.length === 0 && students.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full border border-mist-200 bg-mist-50 mb-4">
            <Database size={32} className="text-slate-400" />
          </div>
          <p className="text-slate-600 mb-4 font-medium">
            No batch or student data saved yet
          </p>
          <button
            onClick={() => navigate("/students/add")}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent-500 text-white text-sm font-semibold transition hover:bg-accent-400"
          >
            <Plus size={16} />
            Add First Student
          </button>
        </div>
      ) : (
        <>
          {/* Batch cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {batches.map((batch) => {
              const enrolled = students.filter((student) =>
                isStudentInBatch(student, batch)
              ).length;
              const isSelected = selectedBatchId === batch.id;

              return (
                <button
                  key={batch.id}
                  type="button"
                  onClick={() =>
                    setSelectedBatchId(isSelected ? null : batch.id)
                  }
                  className={`text-left glass-card rounded-2xl p-5 transition hover:border-accent-500/25 cursor-pointer ${
                    isSelected
                      ? "border-accent-500 ring-2 ring-accent-500/20"
                      : ""
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-ink-950">
                      {batch.id}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full border text-xs font-medium ${
                        batch.active
                          ? "border-mint-200 bg-mint-100 text-accent-200"
                          : "border-mist-300 bg-mist-100 text-slate-500"
                      }`}
                    >
                      {batch.active ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <p className="text-sm text-slate-500">{batch.course}</p>

                  <div className="mt-3 space-y-2 text-sm text-slate-500">
                    <div className="flex items-center gap-2">
                      <UserRound size={14} className="text-slate-400" />
                      {batch.trainer || "—"}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock size={14} className="text-slate-400" />
                      {batch.time || "—"}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-mist-200 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-sm text-slate-500">
                      <Users size={14} className="text-slate-400" />
                      {enrolled} / {batch.capacity || 0}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-accent-200">
                      View students
                      <ChevronRight size={14} />
                    </span>
                  </div>
                </button>
              );
            })}

            {/* Bina batch wale students */}
            {unassignedCount > 0 && (
              <button
                type="button"
                onClick={() =>
                  setSelectedBatchId(
                    selectedBatchId === "unassigned" ? null : "unassigned"
                  )
                }
                className={`text-left glass-card rounded-2xl p-5 border-dashed transition hover:border-accent-500/25 cursor-pointer ${
                  selectedBatchId === "unassigned"
                    ? "border-accent-500 ring-2 ring-accent-500/20"
                    : ""
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-ink-950">
                    Unassigned students
                  </span>
                </div>
                <p className="text-sm text-slate-500">
                  Jin students ka batch select nahi hua
                </p>

                <div className="mt-4 pt-3 border-t border-mist-200 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm text-slate-500">
                    <Users size={14} className="text-slate-400" />
                    {unassignedCount} student{unassignedCount === 1 ? "" : "s"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-accent-200">
                    View students
                    <ChevronRight size={14} />
                  </span>
                </div>
              </button>
            )}
          </div>

          {/* Selected batch ke students */}
          {selectedBatchId ? (
            <div className="glass-card rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-mist-200 bg-mist-50 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-ink-950">
                    {selectedTitle}
                  </h2>
                  {selectedBatch && (
                    <p className="text-xs text-slate-400 mt-0.5">
                      {selectedBatch.course}
                    </p>
                  )}
                </div>
                <span className="text-sm text-slate-500">
                  {selectedStudents.length} student
                  {selectedStudents.length === 1 ? "" : "s"}
                </span>
              </div>

              {selectedStudents.length === 0 ? (
                <div className="p-10 text-center">
                  <p className="text-slate-600 mb-4 font-medium">
                    {admission === "all"
                      ? "Is batch me abhi koi student nahi hai"
                      : "Is filter ke hisaab se koi student nahi mila"}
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
                          Course
                        </th>
                        <th className="text-left py-3 px-6 text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Admission
                        </th>
                        <th className="text-left py-3 px-6 text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Email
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
                      {selectedStudents.map((student) => (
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
                                  ID:{" "}
                                  {student.studentId || student.id.slice(0, 8)}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-6 text-slate-500 text-sm">
                            {student.course || "—"}
                          </td>
                          <td className="py-3 px-6">
                            {renderAdmissionBadge(student)}
                          </td>
                          <td className="py-3 px-6 text-slate-500 text-sm">
                            {student.email || "—"}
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
                                onClick={() => handlePhotoClick(student.id)}
                                className="p-2 rounded-lg text-slate-400 hover:text-accent-300 hover:bg-mist-100 transition"
                                title="Add / change photo"
                              >
                                <Camera size={16} />
                              </button>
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
          ) : (
            <div className="glass-card rounded-2xl p-8 text-center">
              <p className="text-slate-500 text-sm">
                Upar kisi batch card par click karein, us batch ke students
                yahan dikhenge
              </p>
            </div>
          )}
        </>
      )}

      {/* Hidden file input - student photo ke liye */}
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handlePhotoChange}
      />
    </div>
  );
}
