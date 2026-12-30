import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import {
  CATEGORIES,
  PRIORITIES,
  computeTaskStats,
  createSampleTasks,
  filterAndSortTasks,
  generateId,
  normalizeTitle,
  sanitizeTasks,
  validateTask,
} from '../utils/taskUtils';

const TASKS_STORAGE_KEY = 'planify_tasks';
const THEME_STORAGE_KEY = 'planify_theme';

const TaskContext = createContext(null);

function getPreferredTheme() {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }
  return 'light';
}

function sanitizeTheme(value) {
  return value === 'dark' || value === 'light' ? value : getPreferredTheme();
}

export function TaskProvider({ children }) {
  const [tasks, setTasks, tasksStorageMeta] = useLocalStorage(
    TASKS_STORAGE_KEY,
    () => createSampleTasks(),
    sanitizeTasks
  );

  const [theme, setTheme] = useLocalStorage(
    THEME_STORAGE_KEY,
    getPreferredTheme,
    sanitizeTheme
  );

  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('created-desc');
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const tasksRef = useRef(tasks);

  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message, tone = 'info', action = null) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    const duration = action ? 5000 : 3000;
    setToast({ id: Date.now(), message, tone, action });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, duration);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast(null);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, [setTheme]);

  const addTask = useCallback(
    ({ title, dueDate = '', priority = 'Medium', category = 'Work' }) => {
      const validation = validateTask(
        { title, dueDate, priority, category },
        tasksRef.current
      );
      if (validation) {
        return { ok: false, error: validation.error, field: validation.field };
      }

      const newTask = {
        id: generateId(),
        title: normalizeTitle(title),
        completed: false,
        dueDate: typeof dueDate === 'string' ? dueDate : '',
        priority: PRIORITIES.includes(priority) ? priority : 'Medium',
        category: CATEGORIES.includes(category) ? category : 'Other',
        createdAt: new Date().toISOString(),
      };

      setTasks((prev) => [newTask, ...prev]);
      showToast('Task added to your board', 'success');
      return { ok: true, task: newTask };
    },
    [setTasks, showToast]
  );

  const toggleTask = useCallback(
    (taskId) => {
      const target = tasksRef.current.find((task) => task.id === taskId);
      if (!target) return;

      const nextCompleted = !target.completed;
      setTasks((prev) =>
        prev.map((task) =>
          task.id === taskId ? { ...task, completed: nextCompleted } : task
        )
      );

      if (nextCompleted) {
        showToast('Task completed', 'success', {
          label: 'Undo',
          onClick: () => {
            setTasks((prev) =>
              prev.map((task) =>
                task.id === taskId ? { ...task, completed: false } : task
              )
            );
            showToast('Task restored to active', 'info');
          },
        });
      } else {
        showToast('Task marked as active', 'info');
      }
    },
    [setTasks, showToast]
  );

  const updateTask = useCallback(
    (taskId, updates) => {
      const validation = validateTask(updates, tasksRef.current, taskId);
      if (validation) {
        return { ok: false, error: validation.error, field: validation.field };
      }

      setTasks((prev) =>
        prev.map((task) => {
          if (task.id !== taskId) return task;
          return {
            ...task,
            title:
              updates.title !== undefined
                ? normalizeTitle(updates.title)
                : task.title,
            dueDate:
              updates.dueDate !== undefined ? updates.dueDate : task.dueDate,
            priority:
              updates.priority !== undefined &&
              PRIORITIES.includes(updates.priority)
                ? updates.priority
                : task.priority,
            category:
              updates.category !== undefined &&
              CATEGORIES.includes(updates.category)
                ? updates.category
                : task.category,
          };
        })
      );

      showToast('Task updated', 'success');
      return { ok: true };
    },
    [setTasks, showToast]
  );

  const deleteTask = useCallback(
    (taskId) => {
      setTasks((prev) => prev.filter((task) => task.id !== taskId));
      showToast('Task deleted successfully', 'success');
    },
    [setTasks, showToast]
  );

  const clearCompleted = useCallback(() => {
    const removedCount = tasksRef.current.filter((task) => task.completed).length;
    if (removedCount === 0) return;
    setTasks((prev) => prev.filter((task) => !task.completed));
    showToast(
      `Deleted ${removedCount} completed ${
        removedCount === 1 ? 'task' : 'tasks'
      }`,
      'success'
    );
  }, [setTasks, showToast]);

  const loadSampleTasks = useCallback(() => {
    setTasks(createSampleTasks());
    showToast('Sample tasks loaded', 'success');
  }, [setTasks, showToast]);

  const resetFilters = useCallback(() => {
    setStatusFilter('all');
    setCategoryFilter('all');
    setSearchQuery('');
    setSortBy('created-desc');
  }, []);

  const stats = useMemo(() => computeTaskStats(tasks), [tasks]);

  const filteredTasks = useMemo(
    () =>
      filterAndSortTasks(tasks, {
        statusFilter,
        categoryFilter,
        searchQuery,
        sortBy,
      }),
    [tasks, statusFilter, categoryFilter, searchQuery, sortBy]
  );

  const hasActiveFilters =
    statusFilter !== 'all' ||
    categoryFilter !== 'all' ||
    searchQuery.trim() !== '';

  const value = useMemo(
    () => ({
      tasks,
      filteredTasks,
      stats,
      statusFilter,
      setStatusFilter,
      categoryFilter,
      setCategoryFilter,
      searchQuery,
      setSearchQuery,
      sortBy,
      setSortBy,
      hasActiveFilters,
      theme,
      toggleTheme,
      toast,
      dismissToast,
      storageError: tasksStorageMeta.error,
      clearStorageError: tasksStorageMeta.clearError,
      addTask,
      toggleTask,
      updateTask,
      deleteTask,
      clearCompleted,
      loadSampleTasks,
      resetFilters,
    }),
    [
      tasks,
      filteredTasks,
      stats,
      statusFilter,
      categoryFilter,
      searchQuery,
      sortBy,
      hasActiveFilters,
      theme,
      toggleTheme,
      toast,
      dismissToast,
      tasksStorageMeta.error,
      tasksStorageMeta.clearError,
      addTask,
      toggleTask,
      updateTask,
      deleteTask,
      clearCompleted,
      loadSampleTasks,
      resetFilters,
    ]
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
}
