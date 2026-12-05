import { useState } from "react";
import {
  CalendarCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Save,
  Search,
  UserRound,
  Users,
  X,
} from "lucide-react";
import Swal from "sweetalert2";
import { get, set } from "../utils/localStorage";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const STATUS = { PRESENT: "Present", ABSENT: "Absent" };

// Date ko "2026-12-05" jaisi key me badlo (localStorage ke liye)
const toDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

// Do dates ek hi din hain ya nahi
const isSameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export default function Attendance() {
  const [students] = useState(() => get("students"));
  const [batches] = useState(() => get("batches"));
  // attendance = { "2026-12-05": { studentId: "Present" | "Absent" } }
  const [attendance, setAttendance] = useState(() => get("attendance", {}));

  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(today);
  const [viewMonth, setViewMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [search, setSearch] = useState("");
  const [batchFilter, setBatchFilter] = useState("all");

  // Abhi mark kiye gaye students (jab tak Save nahi hota)
  const [draft, setDraft] = useState(
    () => get("attendance", {})[toDateKey(today)] || {}
  );

  const dateKey = toDateKey(selectedDate);
  // Table sirf draft dikhata hai, Save par localStorage me jata hai
  const dayRecords = draft;

  // Name / email se search + batch filter
  const filteredStudents = students.filter((student) => {
    const text = `${student.firstName || ""} ${student.lastName || ""} ${
      student.email || ""
    }`.toLowerCase();

    if (!text.includes(search.toLowerCase())) return false;
    if (batchFilter === "all") return true;

    return student.batchId === batchFilter;
  });

  const presentCount = filteredStudents.filter(
    (student) => dayRecords[student.id] === STATUS.PRESENT
  ).length;
  const absentCount = filteredStudents.filter(
    (student) => dayRecords[student.id] === STATUS.ABSENT
  ).length;
  const unmarkedCount = filteredStudents.length - presentCount - absentCount;
  const presentPercent = filteredStudents.length
    ? Math.round((presentCount / filteredStudents.length) * 100)
    : 0;

  // Present / Absent mark karo (dubara click karne par mark hat jata hai)
  const updateStatus = (studentId, status) => {
    const nextDay = { ...draft };

    if (nextDay[studentId] === status) {
      delete nextDay[studentId];
    } else {
      nextDay[studentId] = status;
    }

    setDraft(nextDay);
  };

  // Filter kiye gaye saare students ek saath mark karo
  const markAll = (status) => {
    const nextDay = { ...draft };
    filteredStudents.forEach((student) => {
      nextDay[student.id] = status;
    });
    setDraft(nextDay);

    // Mark hone ke baad search aur batch filter default (empty) par
    setSearch("");
    setBatchFilter("all");
  };

  // Filter kiye gaye students ke marks hatao
  const clearDay = () => {
    const nextDay = { ...draft };
    filteredStudents.forEach((student) => {
      delete nextDay[student.id];
    });
    setDraft(nextDay);

    // Clear ke baad bhi filters default (empty) par
    setSearch("");
    setBatchFilter("all");
  };

  // Final submit - draft save karo aur table ka data clear kar do
  const saveAttendance = () => {
    const next = { ...attendance, [dateKey]: draft };

    set("attendance", next);
    setAttendance(next);

    // Save hone ke baad marks clear ho jate hain (list wahin rehti hai)
    setDraft({});
    setSearch("");
    setBatchFilter("all");

    Swal.fire({
      toast: true,
      position: "top-end",
      icon: "success",
      title: "Attendance saved successfully!",
      showConfirmButton: false,
      timer: 1800,
      timerProgressBar: true,
    });
  };

  const markedCount = Object.keys(draft).length;

  // Calendar ka data
  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarCells = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  const goToMonth = (offset) => {
    setViewMonth(new Date(year, month + offset, 1));
  };

  const selectDay = (day) => {
    selectDate(new Date(year, month, day));
  };

  // Date badalne par us din ka saved record load karo
  const selectDate = (date) => {
    setSelectedDate(date);
    setDraft(attendance[toDateKey(date)] || {});
  };

  const goToToday = () => {
    const now = new Date();
    selectDate(now);
    setViewMonth(new Date(now.getFullYear(), now.getMonth(), 1));
  };

  const selectedLabel = selectedDate.toLocaleDateString(undefined, {
    weekday: "long",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-ink-950">
            Attendance
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Calendar se din chunein, batch ya naam se student dhoondein aur
            Present / Absent mark karein
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-xl border border-mist-200 bg-white px-4 py-2.5 text-sm text-slate-600">
            <CalendarCheck size={16} className="text-accent-200" />
            {selectedLabel}
          </div>
          <button
            onClick={goToToday}
            className="px-4 py-2.5 rounded-xl border border-mist-200 bg-mist-50 text-sm font-medium text-slate-600 hover:bg-mist-100 hover:text-ink-950 transition"
          >
            Today
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - calendar + summary */}
        <div className="space-y-6">
          {/* Calendar */}
          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={() => goToMonth(-1)}
                className="p-2 rounded-lg text-slate-400 hover:text-ink-950 hover:bg-mist-100 transition"
                title="Previous month"
              >
                <ChevronLeft size={16} />
              </button>
              <p className="text-sm font-semibold text-ink-950">
                {viewMonth.toLocaleDateString(undefined, {
                  month: "long",
                  year: "numeric",
                })}
              </p>
              <button
                onClick={() => goToMonth(1)}
                className="p-2 rounded-lg text-slate-400 hover:text-ink-950 hover:bg-mist-100 transition"
                title="Next month"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-2">
              {WEEKDAYS.map((day) => (
                <span
                  key={day}
                  className="text-center text-[11px] font-semibold uppercase text-slate-400"
                >
                  {day}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarCells.map((day, index) => {
                if (!day) return <span key={`blank-${index}`} />;

                const cellDate = new Date(year, month, day);
                const cellKey = toDateKey(cellDate);
                const isSelected = isSameDay(cellDate, selectedDate);
                const isToday = isSameDay(cellDate, today);
                const hasRecords =
                  attendance[cellKey] &&
                  Object.keys(attendance[cellKey]).length > 0;

                return (
                  <button
                    key={cellKey}
                    type="button"
                    onClick={() => selectDay(day)}
                    className={`relative h-9 rounded-lg text-sm transition ${
                      isSelected
                        ? "bg-accent-500 text-white font-semibold shadow-[0_12px_24px_-18px_rgba(13,59,56,0.9)]"
                        : isToday
                        ? "border border-accent-500/40 text-ink-950 font-medium hover:bg-mist-100"
                        : "text-slate-600 hover:bg-mist-100"
                    }`}
                  >
                    {day}
                    {hasRecords && (
                      <span
                        className={`absolute bottom-1 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full ${
                          isSelected ? "bg-white" : "bg-accent-300"
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <p className="mt-4 text-xs text-slate-400">
              Dot wale dinon ki attendance save hai
            </p>
          </div>

          {/* Day summary */}
          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-ink-950">
                {selectedDate.toLocaleDateString(undefined, {
                  day: "2-digit",
                  month: "short",
                })}{" "}
                ka summary
              </h2>
              <span className="text-xs text-slate-400">
                {filteredStudents.length} students
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-mint-200 bg-mint-100 px-2 py-3">
                <p className="text-lg font-semibold text-accent-200">
                  {presentCount}
                </p>
                <p className="text-[11px] text-slate-500">Present</p>
              </div>
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-2 py-3">
                <p className="text-lg font-semibold text-rose-500">
                  {absentCount}
                </p>
                <p className="text-[11px] text-slate-500">Absent</p>
              </div>
              <div className="rounded-xl border border-mist-200 bg-mist-50 px-2 py-3">
                <p className="text-lg font-semibold text-ink-950">
                  {unmarkedCount}
                </p>
                <p className="text-[11px] text-slate-500">Unmarked</p>
              </div>
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
                <span>Present rate</span>
                <span className="font-medium text-ink-950">
                  {presentPercent}%
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-mist-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-accent-500 transition-all"
                  style={{ width: `${presentPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right column - filters + students */}
        <div className="lg:col-span-2 space-y-6">
          {/* Filters */}
          <div className="glass-card rounded-2xl p-4">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl glass-input transition flex-1">
                <Search size={18} className="text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Student ka naam ya email..."
                  className="flex-1 bg-transparent outline-none text-ink-950 placeholder-slate-400 text-sm"
                />
              </div>

              <select
                value={batchFilter}
                onChange={(e) => setBatchFilter(e.target.value)}
                className="px-4 py-2.5 rounded-xl glass-input text-sm text-ink-950 md:w-56"
              >
                <option value="all">All batches</option>
                {batches.map((batch) => (
                  <option key={batch.id} value={batch.id}>
                    {batch.id} — {batch.course}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2 mt-3">
              <button
                onClick={() => markAll(STATUS.PRESENT)}
                disabled={filteredStudents.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-mint-200 bg-mint-100 text-xs font-medium text-accent-200 hover:bg-mint-200/70 transition disabled:opacity-40"
              >
                <Check size={13} />
                Mark all present
              </button>
              <button
                onClick={() => markAll(STATUS.ABSENT)}
                disabled={filteredStudents.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-xs font-medium text-rose-500 hover:bg-rose-100 transition disabled:opacity-40"
              >
                <X size={13} />
                Mark all absent
              </button>
              <button
                onClick={clearDay}
                disabled={filteredStudents.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-mist-200 bg-white text-xs font-medium text-slate-500 hover:bg-mist-100 hover:text-ink-950 transition disabled:opacity-40"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Students */}
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-mist-200 bg-mist-50 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-ink-950">
                Students — {selectedDate.toLocaleDateString(undefined, {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </h2>
              <span className="text-sm text-slate-500">
                {filteredStudents.length} student
                {filteredStudents.length === 1 ? "" : "s"}
              </span>
            </div>

            {students.length === 0 ? (
              <div className="p-12 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full border border-mist-200 bg-mist-50 mb-4">
                  <Users size={30} className="text-slate-400" />
                </div>
                <p className="text-slate-600 font-medium">
                  Abhi koi student add nahi hua
                </p>
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="p-12 text-center">
                <p className="text-slate-600 font-medium">
                  Is filter ke hisaab se koi student nahi mila
                </p>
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
                        Batch
                      </th>
                      <th className="text-left py-3 px-6 text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Attendance
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map((student) => {
                      const status = dayRecords[student.id];

                      return (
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
                                  {student.studentId ||
                                    student.id.slice(0, 8)}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-6 text-slate-500 text-sm">
                            {student.course || "—"}
                          </td>
                          <td className="py-3 px-6 text-slate-500 text-sm">
                            {student.batchId || "—"}
                          </td>
                          <td className="py-3 px-6">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() =>
                                  updateStatus(student.id, STATUS.PRESENT)
                                }
                                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-medium transition ${
                                  status === STATUS.PRESENT
                                    ? "border-mint-200 bg-mint-100 text-accent-200"
                                    : "border-mist-200 bg-white text-slate-500 hover:bg-mist-100"
                                }`}
                              >
                                <Check size={13} />
                                Present
                              </button>
                              <button
                                onClick={() =>
                                  updateStatus(student.id, STATUS.ABSENT)
                                }
                                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-medium transition ${
                                  status === STATUS.ABSENT
                                    ? "border-rose-200 bg-rose-50 text-rose-500"
                                    : "border-mist-200 bg-white text-slate-500 hover:bg-mist-100"
                                }`}
                              >
                                <X size={13} />
                                Absent
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Footer - final submit */}
            <div className="border-t border-mist-200 bg-mist-50 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <p className="inline-flex items-center gap-2 text-xs text-slate-500">
                <UserRound size={14} className="text-slate-400" />
                Save dabane par attendance save ho kar marks clear ho jate hain
              </p>
              <button
                onClick={saveAttendance}
                disabled={markedCount === 0}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-accent-500 text-sm font-semibold text-white hover:bg-accent-400 hover:shadow-[0_14px_28px_-16px_rgba(13,59,56,0.85)] transition disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Save size={15} />
                Save Attendance{markedCount > 0 ? ` (${markedCount})` : ""}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
