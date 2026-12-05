
import { useEffect, useMemo, useState } from "react";
import { Users, BookOpen, Calendar, TrendingUp, ArrowUpRight } from "lucide-react";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { get } from "../utils/localStorage";

const barHeights = [40, 65, 45, 80, 55, 90, 70];

// Chart ke labels ke liye lambe naam chhote karo
const shortLabel = (label, limit = 12) =>
  label.length > limit ? label.substring(0, limit) + "..." : label;

// List ko "kitni baar aaya" ke hisab se { name, value } me badal deta hai
const countBy = (list, pick) => {
  const counts = {};

  list.forEach((item) => {
    const key = pick(item) || "Unassigned";
    counts[key] = (counts[key] || 0) + 1;
  });

  return Object.entries(counts).map(([name, value]) => ({
    name: shortLabel(name),
    value,
  }));
};

// Tooltip aur label me value kaise dikhe
const formatValue = (value, unit) =>
  unit === "currency"
    ? `₹${Number(value).toLocaleString("en-IN")}`
    : `${value}`;

export default function DashboardHome() {
  // Data directly localStorage se aa raha hai
  const [students] = useState(() => get("students"));
  const [courses] = useState(() => get("courses"));
  const [batches] = useState(() => get("batches"));
  const [loading, setLoading] = useState(true);
  // Kaunsa card click hua hai - null matlab default charts
  const [activeCard, setActiveCard] = useState(null);

  // Sirf loading animation ke liye
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const stats = useMemo(() => {
    const totalFee = courses.reduce(
      (sum, course) => sum + (parseInt(course.fee) || 0),
      0
    );

    return {
      totalStudents: students.length,
      totalCourses: courses.length,
      totalBatches: batches.length,
      totalFee: totalFee,
    };
  }, [students, courses, batches]);

  const recentStudents = useMemo(() => students.slice(0, 5), [students]);

  // Har card ka apna chart data + colour (colour wahi jo us card par hai)
  const views = useMemo(
    () => ({
      students: {
        barTitle: "Students per Course",
        barNote: "Monthly",
        pieTitle: "Student Share",
        pieNote: "By course",
        color: "#9fd28d", // mint - Total Students card
        barUnit: "count",
        pieUnit: "count",
        barData: countBy(students, (student) => student.course),
        pieData: countBy(students, (student) => student.course),
      },
      courses: {
        barTitle: "Courses by Category",
        barNote: "All courses",
        pieTitle: "Course Levels",
        pieNote: "Beginner / Advanced",
        color: "#7cc8bd", // aqua - Total Courses card
        barUnit: "count",
        pieUnit: "count",
        barData: countBy(courses, (course) => course.category),
        pieData: countBy(courses, (course) => course.level),
      },
      batches: {
        barTitle: "Batches per Course",
        barNote: "All batches",
        pieTitle: "Batch Status",
        pieNote: "Upcoming / Ongoing",
        color: "#ef9fae", // blush - Active Batches card
        barUnit: "count",
        pieUnit: "count",
        barData: countBy(batches, (batch) => batch.course),
        pieData: countBy(batches, (batch) => batch.status),
      },
      revenue: {
        barTitle: "Fee per Course",
        barNote: "In rupees",
        pieTitle: "Revenue Distribution",
        pieNote: "By fee",
        color: "#b3aceb", // lilac - Total Revenue card
        barUnit: "currency",
        pieUnit: "currency",
        barData: courses.map((course) => ({
          name: shortLabel(course.courseName),
          value: parseInt(course.fee) || 0,
        })),
        pieData: courses.map((course) => ({
          name: shortLabel(course.courseName, 15),
          value: parseInt(course.fee) || 0,
        })),
      },
    }),
    [students, courses, batches]
  );

  // Koi card click nahi hua to yahi default view rehta hai
  const defaultView = {
    barTitle: "Students per Course",
    barNote: "Monthly",
    pieTitle: "Revenue Distribution",
    pieNote: "By fee",
    color: "#9fd28d",
    pieColor: "#b3aceb",
    barUnit: "count",
    pieUnit: "currency",
    barData: views.students.barData,
    pieData: views.revenue.pieData,
  };

  const view = activeCard ? views[activeCard] : defaultView;
  const barColor = view.color;
  const pieColor = view.pieColor || view.color;

  // Data khali ho to dummy point, warna chart "No Data" dikhata hai
  const barData =
    view.barData.length > 0 ? view.barData : [{ name: "No Data", value: 0 }];
  const pieData =
    view.pieData.length > 0 ? view.pieData : [{ name: "No Data", value: 0 }];

  // Colour intensity ke liye sabse badi value
  const maxBarValue = Math.max(...barData.map((item) => item.value), 1);
  const maxPieValue = Math.max(...pieData.map((item) => item.value), 1);

  // Har card ka apna pastel tint
  const statCards = [
    {
      key: "students",
      icon: Users,
      label: "Total Students",
      value: stats.totalStudents,
      trend: "+12%",
      surface: "from-mint-200 to-mint-100",
    },
    {
      key: "courses",
      icon: BookOpen,
      label: "Total Courses",
      value: stats.totalCourses,
      trend: "+8%",
      surface: "from-aqua-200 to-aqua-100",
    },
    {
      key: "batches",
      icon: Calendar,
      label: "Active Batches",
      value: stats.totalBatches,
      trend: "+5%",
      surface: "from-blush-200 to-blush-100",
    },
    {
      key: "revenue",
      icon: TrendingUp,
      label: "Total Revenue",
      value: `₹${(stats.totalFee / 100000).toFixed(1)}L`,
      trend: "+18%",
      surface: "from-lilac-200 to-lilac-100",
    },
  ];

  // Chuni hui card ka naam
  const activeLabel = statCards.find((card) => card.key === activeCard)?.label;

  const tooltipStyle = {
    backgroundColor: "#ffffff",
    border: "1px solid #e4eae6",
    borderRadius: "12px",
    color: "#0a2b2a",
    boxShadow: "0 20px 40px -28px rgba(10,43,42,0.45)",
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
          <p className="text-slate-500 font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-ink-950">Dashboard</h1>
          <p className="text-slate-500 mt-2">Welcome back! Track your institution's performance</p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-mist-200 bg-white px-4 py-2 text-xs text-slate-500 shadow-[0_10px_24px_-22px_rgba(10,43,42,0.9)]">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Live overview
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map(({ key, icon: Icon, label, value, trend, surface }) => {
          const isActive = activeCard === key;

          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveCard(isActive ? null : key)}
              aria-pressed={isActive}
              className={`relative overflow-hidden rounded-2xl border bg-linear-to-br ${surface} p-5 text-left shadow-[0_18px_38px_-32px_rgba(10,43,42,0.85)] transition hover:-translate-y-0.5 hover:shadow-[0_24px_45px_-30px_rgba(10,43,42,0.75)] cursor-pointer ${
                isActive
                  ? "border-ink-950/35 ring-2 ring-ink-950/20"
                  : "border-white/70"
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="rounded-lg bg-white/65 p-2 text-ink-900">
                  <Icon className="w-4 h-4" />
                </div>
                {/* Card button hai, isliye andar button nahi - span use kiya */}
                <span className="text-ink-900/40 leading-none tracking-[0.15em]">...</span>
              </div>

              <p className="mt-4 text-xs font-medium text-ink-900/70">{label}</p>
              <p className="text-3xl font-semibold text-ink-950 mt-1 tracking-tight">{value}</p>

              <div className="mt-4 flex items-end justify-between gap-3">
                <p className="text-xs text-ink-900/70 flex items-center gap-1">
                  <ArrowUpRight size={13} className="text-accent-200" />
                  {trend} this month
                </p>

                {/* Sparkline */}
                <div className="flex items-end gap-1 h-9">
                  {barHeights.map((height, index) => (
                    <span
                      key={index}
                      className="w-1.5 rounded-full bg-ink-950/45"
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Kaunsa card chuna hai uska hint */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          {activeCard
            ? `Showing charts for "${activeLabel}"`
            : "Click any card above to see its data here"}
        </p>
        {activeCard && (
          <button
            type="button"
            onClick={() => setActiveCard(null)}
            className="rounded-full border border-mist-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 hover:border-accent-500/30 hover:text-ink-950 transition"
          >
            Show default
          </button>
        )}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart - card ke hisab se badalta hai */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-start justify-between mb-6 gap-3">
            <div>
              <h2 className="text-lg font-semibold text-ink-950">{view.barTitle}</h2>
              <p className="text-xs text-slate-400 mt-1">
                {activeCard ? `${activeLabel} ka data` : "Default view"}
              </p>
            </div>
            <span className="rounded-full border border-mist-200 bg-mist-50 px-3 py-1 text-xs text-slate-500 whitespace-nowrap">
              {view.barNote}
            </span>
          </div>
          {barData[0].name !== "No Data" ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f0" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3a3" tick={{ fill: "#7b8b8a", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis
                  stroke="#94a3a3"
                  tick={{ fill: "#7b8b8a", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) =>
                    view.barUnit === "currency" && value >= 1000
                      ? `${Math.round(value / 1000)}k`
                      : value
                  }
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  cursor={{ fill: barColor, fillOpacity: 0.12 }}
                  formatter={(value) => formatValue(value, view.barUnit)}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={48}>
                  {/* Jitni value zyada, utna gehra us card ka colour */}
                  {barData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={barColor}
                      fillOpacity={0.45 + (entry.value / maxBarValue) * 0.55}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-75 flex items-center justify-center text-slate-400">
              No data available
            </div>
          )}
        </div>

        {/* Pie Chart - card ke hisab se badalta hai */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-start justify-between mb-6 gap-3">
            <div>
              <h2 className="text-lg font-semibold text-ink-950">{view.pieTitle}</h2>
              <p className="text-xs text-slate-400 mt-1">
                {activeCard ? `${activeLabel} ka data` : "Default view"}
              </p>
            </div>
            <span className="rounded-full border border-mist-200 bg-mist-50 px-3 py-1 text-xs text-slate-500 whitespace-nowrap">
              {view.pieNote}
            </span>
          </div>
          {pieData[0].name !== "No Data" ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) =>
                    view.pieUnit === "currency"
                      ? `${name}: ₹${Math.round(value / 1000)}k`
                      : `${name}: ${value}`
                  }
                  outerRadius={80}
                  innerRadius={45}
                  stroke="#ffffff"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={pieColor}
                      fillOpacity={0.4 + (entry.value / maxPieValue) * 0.6}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => formatValue(value, view.pieUnit)}
                />
                <Legend wrapperStyle={{ color: "#6b7d7b", fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-75 flex items-center justify-center text-slate-400">
              No data available
            </div>
          )}
        </div>
      </div>

      {/* Recent Students */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-ink-950">Recent Students</h2>
          <a href="/students" className="text-accent-300 hover:text-accent-500 text-sm font-medium">
            View All →
          </a>
        </div>

        {recentStudents.length === 0 ? (
          <div className="text-center py-8">
            <Users size={32} className="mx-auto text-slate-400 mb-2" />
            <p className="text-slate-500">No students yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-mist-200">
                  <th className="text-left py-3 px-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Name</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Email</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Course</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentStudents.map((student) => (
                  <tr key={student.id} className="border-b border-mist-200/70 hover:bg-mist-50 transition">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-accent-500 flex items-center justify-center text-white text-xs font-bold overflow-hidden shrink-0">
                          {student.photo ? (
                            <img
                              src={student.photo}
                              alt={student.firstName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            student.firstName?.[0] || 'S'
                          )}
                        </div>
                        <span className="text-ink-950 font-medium">{student.firstName} {student.lastName}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-500">{student.email}</td>
                    <td className="py-3 px-4 text-slate-500">{student.course || '—'}</td>
                    <td className="py-3 px-4">
                      <span className="inline-block px-3 py-1 rounded-full border border-mint-200 bg-mint-100 text-accent-200 text-xs font-medium">
                        Active
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Links */}
      <div className="glass-card rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-ink-950 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <a
            href="/students/add"
            className="p-4 rounded-xl border border-mist-200 bg-mist-50 hover:border-accent-500/30 hover:bg-white transition text-center group"
          >
            <Users className="w-6 h-6 text-slate-400 group-hover:text-accent-300 mx-auto mb-2" />
            <p className="font-medium text-slate-600 group-hover:text-ink-950 text-sm">Add Student</p>
          </a>
          <a
            href="/courses/add"
            className="p-4 rounded-xl border border-mist-200 bg-mist-50 hover:border-accent-500/30 hover:bg-white transition text-center group"
          >
            <BookOpen className="w-6 h-6 text-slate-400 group-hover:text-accent-300 mx-auto mb-2" />
            <p className="font-medium text-slate-600 group-hover:text-ink-950 text-sm">Add Course</p>
          </a>
          <a
            href="/students"
            className="p-4 rounded-xl border border-mist-200 bg-mist-50 hover:border-accent-500/30 hover:bg-white transition text-center group"
          >
            <Users className="w-6 h-6 text-slate-400 group-hover:text-accent-300 mx-auto mb-2" />
            <p className="font-medium text-slate-600 group-hover:text-ink-950 text-sm">View Students</p>
          </a>
          <a
            href="/courses"
            className="p-4 rounded-xl border border-mist-200 bg-mist-50 hover:border-accent-500/30 hover:bg-white transition text-center group"
          >
            <BookOpen className="w-6 h-6 text-slate-400 group-hover:text-accent-300 mx-auto mb-2" />
            <p className="font-medium text-slate-600 group-hover:text-ink-950 text-sm">View Courses</p>
          </a>
        </div>
      </div>
    </div>
  );
}
