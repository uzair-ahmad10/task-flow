import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { axiosInstance } from "../utils/axios";

const STATUS_STYLES = {
  Completed: {
    card: "bg-emerald-200/90 border-emerald-300/80",
    badge: "bg-emerald-100 text-emerald-800 border-emerald-300",
    label: "Completed",
  },
  Progress: {
    card: "bg-amber-200/90 border-amber-300/80",
    badge: "bg-amber-100 text-amber-800 border-amber-300",
    label: "In Progress",
  },
  Pending: {
    card: "bg-rose-200/90 border-rose-300/80",
    badge: "bg-rose-100 text-rose-800 border-rose-300",
    label: "Pending",
  },
};

const INITIAL_FORM = {
  title: "",
  description: "",
  status: "Pending",
  category: "General",
  priority: "High",
};

const formatDate = (timestamp) => {
  if (!timestamp) return "N/A";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "N/A";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
};

const Catalog = () => {
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");

  // Create / Update modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create"); // "create" | "edit"
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete confirmation modal state
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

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
          toast.error(error.response?.data?.message || "Failed to load tasks");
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

  const filteredTasks = useMemo(() => {
    if (statusFilter === "All") return tasks;
    return tasks.filter((task) => task.status === statusFilter);
  }, [tasks, statusFilter]);

  const openCreateModal = () => {
    setModalMode("create");
    setEditingTaskId(null);
    setFormData(INITIAL_FORM);
    setIsModalOpen(true);
  };

  const openEditModal = (task) => {
    setModalMode("edit");
    setEditingTaskId(task._id);
    setFormData({
      title: task.title || "",
      description: task.description || "",
      status: task.status || "Pending",
      category: task.category || "General",
      priority: task.priority || "High",
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isSubmitting) return;
    setIsModalOpen(false);
    setEditingTaskId(null);
    setFormData(INITIAL_FORM);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedTitle = formData.title.trim();
    const trimmedCategory = formData.category.trim() || "General";
    const trimmedDescription = formData.description.trim();

    if (!trimmedTitle) {
      toast.error("Task title is required.");
      return;
    }

    const payload = {
      title: trimmedTitle,
      status: formData.status,
      category: trimmedCategory,
      priority: formData.priority,
      ...(trimmedDescription ? { description: trimmedDescription } : {}),
    };

    setIsSubmitting(true);
    try {
      if (modalMode === "create") {
        const res = await axiosInstance.post("/task/create-task", payload);
        if (res.data?.task) {
          setTasks((prev) => [res.data.task, ...prev]);
        }
        toast.success(res.data?.message || "Task created successfully.");
      } else {
        const res = await axiosInstance.put(
          `/task/update-task/${editingTaskId}`,
          {
            ...payload,
            description: trimmedDescription,
          }
        );
        if (res.data?.task) {
          setTasks((prev) =>
            prev.map((t) => (t._id === editingTaskId ? res.data.task : t))
          );
        }
        toast.success(res.data?.message || "Task updated successfully.");
      }
      setIsModalOpen(false);
      setEditingTaskId(null);
      setFormData(INITIAL_FORM);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          `Failed to ${modalMode === "create" ? "create" : "update"} task`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setIsDeleting(true);
    try {
      const res = await axiosInstance.delete(
        `/task/delete-task/${taskToDelete._id}`
      );
      setTasks((prev) => prev.filter((t) => t._id !== taskToDelete._id));
      toast.success(res.data?.message || "Task deleted successfully.");
      setTaskToDelete(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete task");
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-slate-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Task Catalog</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {filteredTasks.length}{" "}
            {filteredTasks.length === 1 ? "task" : "tasks"} shown
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Status Filter Pills */}
          <div className="flex items-center gap-1.5 bg-white/70 backdrop-blur-md p-1 rounded-full border border-slate-200/80">
            {[
              { key: "All", label: "All" },
              { key: "Pending", label: "Pending" },
              { key: "Progress", label: "In Progress" },
              { key: "Completed", label: "Completed" },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  statusFilter === tab.key
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create Task
          </button>
        </div>
      </div>

      {/* Cards Grid */}
      {filteredTasks.length === 0 ? (
        <div className="bg-white/75 backdrop-blur-md rounded-3xl p-12 text-center border border-slate-200/80 shadow-sm">
          <p className="text-base font-semibold text-slate-700">
            No tasks found
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {statusFilter === "All"
              ? "Click 'Create Task' to add your first task."
              : `No tasks with "${STATUS_STYLES[statusFilter]?.label || statusFilter}" status.`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredTasks.map((task) => {
            const style =
              STATUS_STYLES[task.status] || STATUS_STYLES.Pending;

            return (
              <div
                key={task._id}
                className={`rounded-3xl p-5 border shadow-sm flex flex-col justify-between min-h-[250px] transition-transform duration-200 hover:-translate-y-0.5 ${style.card}`}
              >
                <div>
                  {/* Top Row: Category Pill & Delete Button */}
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-block px-3 py-1 rounded-full bg-white/95 text-slate-800 text-xs font-semibold truncate max-w-[75%] shadow-2xs">
                      {task.category || "General"}
                    </span>

                    <button
                      type="button"
                      onClick={() => setTaskToDelete(task)}
                      aria-label={`Delete ${task.title}`}
                      className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slate-700 hover:text-rose-600 flex items-center justify-center shadow-2xs transition-colors shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Title & Description */}
                  <h3 className="mt-4 text-lg font-bold text-slate-900 leading-snug line-clamp-3">
                    {task.title}
                  </h3>
                  {task.description && (
                    <p className="mt-2 text-xs text-slate-700/90 leading-relaxed line-clamp-3">
                      {task.description}
                    </p>
                  )}
                </div>

                {/* Bottom Row: Date, Status/Priority, Edit Button */}
                <div className="mt-5 pt-3 flex items-end justify-between gap-2">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${style.badge}`}
                      >
                        {style.label}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/70 text-slate-700">
                        {task.priority}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-slate-700/85">
                      {formatDate(task.createdAt)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openEditModal(task)}
                    aria-label={`Edit ${task.title}`}
                    className="w-9 h-9 rounded-full bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center shadow-sm transition-colors shrink-0 cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Update Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl p-6 shadow-xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">
                {modalMode === "create" ? "Create New Task" : "Update Task"}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                disabled={isSubmitting}
                aria-label="Close modal"
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Enter task title"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900/20 focus:border-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Describe the task..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900/20 focus:border-slate-400 resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/20 focus:border-slate-400"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Priority
                  </label>
                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/20 focus:border-slate-400"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Category
                </label>
                <input
                  type="text"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  placeholder="e.g. Design, Engineering, General"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900/20 focus:border-slate-400"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {modalMode === "create" ? "Create Task" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {taskToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4"
          onClick={() => !isDeleting && setTaskToDelete(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-slate-900">Delete Task</h3>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-800">
                "{taskToDelete.title}"
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setTaskToDelete(null)}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer"
              >
                {isDeleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Catalog;
