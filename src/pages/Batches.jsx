
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2, Edit2, Calendar, Users, Clock } from "lucide-react";
import { get, set } from "../utils/localStorage";
import { toast, ToastContainer } from "react-toastify";
import Swal from "sweetalert2";
import "react-toastify/dist/ReactToastify.css";

export default function Batches() {
  const navigate = useNavigate();

  const [batches, setBatches] = useState(() => get("batches"));
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  // Loading animation
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

  // Toggle batch active / inactive
  const handleToggleActive = (id) => {
    const updatedBatches = batches.map((batch) =>
      batch.id === id ? { ...batch, active: !batch.active } : batch
    );

    set("batches", updatedBatches);
    setBatches(updatedBatches);

    const batch = updatedBatches.find((item) => item.id === id);
    toast.success(`Batch ${id} is now ${batch.active ? "Active" : "Inactive"}`);
  };

  // Filtered batches for the table
  const visibleBatches = batches.filter((batch) => {
    if (filter === "active") return batch.active;
    if (filter === "inactive") return !batch.active;
    return true;
  });

  // Delete batch
  const handleDelete = (id, batchId) => {
    Swal.fire({
      title: "Delete Batch?",
      text: `Are you sure you want to delete batch ${batchId}?`,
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
        const updatedBatches = batches.filter(
          (batch) => batch.id !== id
        );

        set("batches", updatedBatches);
        setBatches(updatedBatches);

        toast.success("Batch deleted successfully!");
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
          <p className="text-slate-500 font-medium">Loading batches...</p>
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
            Batches
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Organize and manage all training batches
          </p>
        </div>

        <button
          onClick={() => navigate("/batches/add")}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent-500 text-white text-sm font-semibold transition hover:bg-accent-400 hover:shadow-[0_14px_28px_-16px_rgba(13,59,56,0.85)]"
        >
          <Plus size={18} />
          Add Batch
        </button>
      </div>

      {/* Active / Inactive Filter */}
      <div className="inline-flex rounded-xl border border-mist-200 bg-mist-50 p-1">
        {[
          { key: "all", label: "All", count: batches.length },
          { key: "active", label: "Active", count: batches.filter((batch) => batch.active).length },
          { key: "inactive", label: "Inactive", count: batches.filter((batch) => !batch.active).length },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              filter === tab.key
                ? "bg-accent-500 text-white shadow-[0_14px_28px_-18px_rgba(13,59,56,0.85)]"
                : "text-slate-500 hover:text-ink-950"
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {batches.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full border border-mist-200 bg-mist-50 mb-4">
            <Calendar size={32} className="text-slate-400" />
          </div>

          <p className="text-slate-600 mb-4 font-medium">No batches yet</p>

          <button
            onClick={() => navigate("/batches/add")}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent-500 text-white text-sm font-semibold transition hover:bg-accent-400"
          >
            <Plus size={16} />
            Create First Batch
          </button>
        </div>
      ) : (
        <div className="glass-card rounded-2xl overflow-hidden">
          {visibleBatches.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-slate-500 font-medium">
                No {filter} batches found
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-mist-200 bg-mist-50">
                  <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Batch ID
                  </th>
                  <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Course
                  </th>
                  <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Trainer
                  </th>
                  <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Time
                  </th>
                  <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Students
                  </th>
                  <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Status
                  </th>
                  <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Active / Inactive
                  </th>
                  <th className="text-left py-4 px-6 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {visibleBatches.map((batch) => (
                  <tr
                    key={batch.id}
                    className="border-b border-mist-200/70 hover:bg-mist-50 transition"
                  >
                    <td className="py-4 px-6 font-medium text-ink-950">
                      {batch.id}
                    </td>

                    <td className="py-4 px-6 text-slate-500 text-sm">
                      {batch.course}
                    </td>

                    <td className="py-4 px-6 text-slate-500 text-sm">
                      {batch.trainer}
                    </td>

                    <td className="py-4 px-6 text-slate-500 text-sm">
                      <div className="flex items-center gap-2">
                        <Clock size={14} className="text-slate-400" />
                        {batch.time}
                      </div>
                    </td>

                    <td className="py-4 px-6 text-slate-500 text-sm">
                      <div className="flex items-center gap-1">
                        <Users size={14} className="text-slate-400" />
                        <span>
                          {batch.students}/{batch.capacity}
                        </span>
                      </div>
                    </td>

                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex px-3 py-1 rounded-full border text-xs font-medium transition ${
                          batch.status === "Ongoing"
                            ? "border-mint-200 bg-mint-100 text-accent-200"
                            : batch.status === "Upcoming"
                            ? "border-aqua-200 bg-aqua-100 text-accent-200"
                            : "border-amber-200 bg-amber-50 text-amber-700"
                        }`}
                      >
                        {batch.status}
                      </span>
                    </td>

                    <td className="py-4 px-6">
                      <button
                        onClick={() => handleToggleActive(batch.id)}
                        className={`inline-flex items-center gap-2 ${batch.active ? "text-accent-200" : "text-slate-400"}`}
                      >
                        <span
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                            batch.active ? "bg-accent-500" : "bg-mist-300"
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                              batch.active ? "translate-x-6" : "translate-x-1"
                            }`}
                          />
                        </span>
                        <span className="text-xs font-medium">
                          {batch.active ? "Active" : "Inactive"}
                        </span>
                      </button>
                    </td>

                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate(`/batches/${batch.id}/edit`)}
                          className="p-2 rounded-lg text-slate-400 hover:text-accent-300 hover:bg-mist-100 transition"
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(batch.id, batch.id)}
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

          {/* Footer */}
          <div className="border-t border-mist-200 bg-mist-50 px-6 py-4">
            <p className="text-sm text-slate-500">
              Showing{" "}
              <span className="font-semibold text-ink-950">
                {visibleBatches.length}
              </span>{" "}
              of {batches.length} total batches
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
