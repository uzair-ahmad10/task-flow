import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import { axiosInstance } from "../utils/axios";

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const getDayLabel = (dateString) => {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return null;
  // JS getDay(): 0 = Sun, 1 = Mon, ... 6 = Sat -> map to Mon..Sun index
  const jsDay = date.getDay();
  const idx = jsDay === 0 ? 6 : jsDay - 1;
  return WEEK_DAYS[idx];
};

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchTasks = async () => {
      try {
        const res = await axiosInstance.get("/task/get-all-tasks");
        if (isMounted) {
          setTasks(Array.isArray(res.data?.tasks) ? res.data.tasks : []);
        }
      } catch (error) {
        if (isMounted) {
          toast.error(error.response?.data?.message || "Failed to load dashboard tasks");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchTasks();

    return () => {
      isMounted = false;
    };
  }, []);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "Completed").length;
    const inProgressAndPending = tasks.filter(
      (t) => t.status === "Progress" || t.status === "Pending"
    ).length;

    const completedRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    const remainingRate =
      total > 0 ? Math.round((inProgressAndPending / total) * 100) : 0;

    return {
      total,
      completed,
      inProgressAndPending,
      completedRate,
      remainingRate,
    };
  }, [tasks]);

  const weeklyBarData = useMemo(() => {
    const dayMap = Object.fromEntries(
      WEEK_DAYS.map((day) => [day, { day, total: 0, completed: 0, pending: 0 }])
    );

    tasks.forEach((task) => {
      const label = getDayLabel(task.createdAt);
      if (!label) return;
      dayMap[label].total += 1;
      if (task.status === "Completed") {
        dayMap[label].completed += 1;
      } else {
        dayMap[label].pending += 1;
      }
    });

    return WEEK_DAYS.map((day) => dayMap[day]);
  }, [tasks]);

  const pieData = useMemo(() => {
    if (stats.total === 0) {
      return [{ name: "No Tasks", value: 1, color: "#e2e8f0", isEmpty: true }];
    }

    return [
      {
        name: "Completed",
        value: stats.completed,
        color: "#bef264",
      },
      {
        name: "In Progress & Pending",
        value: stats.inProgressAndPending,
        color: "#fb923c",
      },
    ].filter((item) => item.value > 0);
  }, [stats]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-slate-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Top Row: 3 Summary Boxes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Box 1: Total Tasks */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 shadow-sm border border-slate-200/80 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-600">Total Tasks</h2>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
              {stats.total > 0 ? "100%" : "0%"}
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold text-slate-900 tracking-tight">
              {stats.total}
            </span>
            <span className="text-sm text-slate-500">tasks logged</span>
          </div>

          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-slate-900 transition-all duration-500"
              style={{ width: stats.total > 0 ? "100%" : "0%" }}
            />
          </div>
        </div>

        {/* Box 2: In Progress & Pending */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 shadow-sm border border-slate-200/80 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-600">
              In Progress & Pending
            </h2>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-orange-100 text-orange-700">
              {stats.remainingRate}% remain
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold text-slate-900 tracking-tight">
              {stats.inProgressAndPending}
            </span>
            <span className="text-sm text-slate-500">active tasks</span>
          </div>

          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-orange-400 transition-all duration-500"
              style={{ width: `${stats.remainingRate}%` }}
            />
          </div>
        </div>

        {/* Box 3: Completed Tasks */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 shadow-sm border border-slate-200/80 flex flex-col justify-between gap-4 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-600">
              Completed Tasks
            </h2>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-lime-100 text-lime-800">
              {stats.completedRate}% rate
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold text-slate-900 tracking-tight">
              {stats.completed}
            </span>
            <span className="text-sm text-slate-500">tasks finished</span>
          </div>

          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-lime-400 transition-all duration-500"
              style={{ width: `${stats.completedRate}%` }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Row: Bar Chart & Pie Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Bar Chart */}
        <div className="lg:col-span-7 bg-white/80 backdrop-blur-md rounded-3xl p-6 shadow-sm border border-slate-200/80 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Task Velocity: Total vs. Completed vs. Pending
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Daily distribution comparison by task creation day
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600 shrink-0">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-200" />
                Total
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-lime-400" />
                Completed
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-400" />
                Pending
              </span>
            </div>
          </div>

          <div className="h-64 w-full mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={weeklyBarData}
                margin={{ top: 8, right: 8, left: 8, bottom: 0 }}
                barGap={4}
              >
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 12, fontWeight: 500 }}
                />
                <Tooltip
                  cursor={{ fill: "rgba(148, 163, 184, 0.12)", radius: 10 }}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="total"
                  name="Total"
                  fill="#e2e8f0"
                  radius={[8, 8, 8, 8]}
                  barSize={10}
                />
                <Bar
                  dataKey="completed"
                  name="Completed"
                  fill="#bef264"
                  radius={[8, 8, 8, 8]}
                  barSize={10}
                />
                <Bar
                  dataKey="pending"
                  name="In Progress & Pending"
                  fill="#fb923c"
                  radius={[8, 8, 8, 8]}
                  barSize={10}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
            <p className="text-slate-700 font-semibold">
              {stats.completed} of {stats.total} tasks completed{" "}
              <span className="font-normal text-slate-500">
                ({stats.inProgressAndPending} remaining)
              </span>
            </p>
            <span className="font-semibold text-amber-700">
              {stats.completedRate}% completion rate
            </span>
          </div>
        </div>

        {/* Pie (Donut) Chart */}
        <div className="lg:col-span-5 bg-white/80 backdrop-blur-md rounded-3xl p-6 shadow-sm border border-slate-200/80 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Status Breakdown</h3>
            <p className="text-xs text-slate-500 mt-1">
              Overall ratio of {stats.total} total tasks
            </p>
          </div>

          <div className="relative h-56 w-full my-2 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={84}
                  startAngle={90}
                  endAngle={-270}
                  paddingAngle={
                    stats.completed > 0 && stats.inProgressAndPending > 0 ? 4 : 0
                  }
                  cornerRadius={8}
                  stroke="none"
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                {stats.total > 0 && (
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #e2e8f0",
                      boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
                      fontSize: "12px",
                    }}
                  />
                )}
              </PieChart>
            </ResponsiveContainer>

            {/* Center Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-bold text-slate-900">
                {stats.total}
              </span>
              <span className="text-[10px] font-semibold tracking-wider uppercase text-slate-400">
                Total Tasks
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-4 py-2.5 rounded-2xl bg-slate-50/90 border border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-lime-400 shrink-0" />
                <span className="text-sm font-medium text-slate-700">
                  Completed
                </span>
              </div>
              <span className="text-sm font-semibold text-slate-900">
                {stats.completed}{" "}
                <span className="text-xs font-normal text-slate-500">
                  ({stats.completedRate}%)
                </span>
              </span>
            </div>

            <div className="flex items-center justify-between px-4 py-2.5 rounded-2xl bg-slate-50/90 border border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-orange-400 shrink-0" />
                <span className="text-sm font-medium text-slate-700">
                  In Progress & Pending
                </span>
              </div>
              <span className="text-sm font-semibold text-slate-900">
                {stats.inProgressAndPending}{" "}
                <span className="text-xs font-normal text-slate-500">
                  ({stats.remainingRate}%)
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
