export const CATEGORIES = ['Work', 'Personal', 'Study', 'Other'];
export const PRIORITIES = ['High', 'Medium', 'Low'];

export const PRIORITY_WEIGHT = {
  High: 3,
  Medium: 2,
  Low: 1,
};

export const SORT_OPTIONS = [
  { value: 'created-desc', label: 'Newest First' },
  { value: 'created-asc', label: 'Oldest First' },
  { value: 'due-asc', label: 'Due Date (Earliest)' },
  { value: 'due-desc', label: 'Due Date (Latest)' },
  { value: 'priority-desc', label: 'Priority (High → Low)' },
  { value: 'priority-asc', label: 'Priority (Low → High)' },
];

export const MIN_TITLE_LENGTH = 2;
export const MAX_TITLE_LENGTH = 120;

export function normalizeTitle(rawTitle) {
  return String(rawTitle ?? '')
    .trim()
    .replace(/\s+/g, ' ');
}

export function isValidISODate(isoDate) {
  if (!isoDate) return true;
  if (typeof isoDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return false;
  }
  const [year, month, day] = isoDate.split('-').map(Number);
  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const candidate = new Date(year, month - 1, day);
  return (
    candidate.getFullYear() === year &&
    candidate.getMonth() === month - 1 &&
    candidate.getDate() === day
  );
}

export function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getTodayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysISO(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseLocalDate(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return null;
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

export function isTaskOverdue(task) {
  if (!task || task.completed || !task.dueDate) return false;
  return task.dueDate < getTodayISO();
}

export function formatDueDate(dueDate, completed = false) {
  if (!dueDate) {
    return {
      label: 'No due date',
      fullDate: 'No due date set',
      isOverdue: false,
      isToday: false,
      isYesterday: false,
      isEmpty: true,
    };
  }

  const parsed = parseLocalDate(dueDate);
  if (!parsed) {
    return {
      label: dueDate,
      fullDate: dueDate,
      isOverdue: false,
      isToday: false,
      isYesterday: false,
      isEmpty: false,
    };
  }

  const fullDate = parsed.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const todayISO = getTodayISO();
  const tomorrowISO = addDaysISO(1);
  const yesterdayISO = addDaysISO(-1);
  const isOverdue = !completed && dueDate < todayISO;

  if (dueDate === todayISO) {
    return {
      label: 'Today',
      fullDate,
      isOverdue: false,
      isToday: true,
      isYesterday: false,
      isEmpty: false,
    };
  }
  if (dueDate === tomorrowISO) {
    return {
      label: 'Tomorrow',
      fullDate,
      isOverdue: false,
      isToday: false,
      isYesterday: false,
      isEmpty: false,
    };
  }
  if (dueDate === yesterdayISO) {
    return {
      label: 'Yesterday',
      fullDate,
      isOverdue,
      isToday: false,
      isYesterday: true,
      isEmpty: false,
    };
  }

  const nowYear = new Date().getFullYear();
  const label = parsed.toLocaleDateString(
    'en-US',
    parsed.getFullYear() === nowYear
      ? { month: 'short', day: 'numeric' }
      : { month: 'short', day: 'numeric', year: 'numeric' }
  );

  return {
    label,
    fullDate,
    isOverdue,
    isToday: false,
    isYesterday: false,
    isEmpty: false,
  };
}

export function validateTaskTitle(rawTitle) {
  const normalized = normalizeTitle(rawTitle);
  if (!normalized) {
    return 'Task title cannot be empty.';
  }
  if (normalized.length < MIN_TITLE_LENGTH) {
    return `Task title must be at least ${MIN_TITLE_LENGTH} characters.`;
  }
  if (normalized.length > MAX_TITLE_LENGTH) {
    return `Task title must be ${MAX_TITLE_LENGTH} characters or fewer.`;
  }
  return null;
}

export function isDuplicateTaskTitle(rawTitle, existingTasks = [], excludeTaskId = null) {
  const target = normalizeTitle(rawTitle).toLowerCase();
  if (!target) return false;
  return existingTasks.some(
    (task) =>
      task.id !== excludeTaskId &&
      normalizeTitle(task.title).toLowerCase() === target
  );
}

export function validateTask(
  { title, dueDate = '', priority = 'Medium', category = 'Work' },
  existingTasks = [],
  excludeTaskId = null
) {
  if (title !== undefined) {
    const titleError = validateTaskTitle(title);
    if (titleError) {
      return { field: 'title', error: titleError };
    }
    if (isDuplicateTaskTitle(title, existingTasks, excludeTaskId)) {
      return {
        field: 'title',
        error: 'A task with this title already exists. Please use a unique title.',
      };
    }
  }

  if (dueDate !== undefined && dueDate !== '' && !isValidISODate(dueDate)) {
    return {
      field: 'dueDate',
      error: 'Please choose a valid due date (YYYY-MM-DD).',
    };
  }

  if (priority !== undefined && !PRIORITIES.includes(priority)) {
    return {
      field: 'priority',
      error: 'Please select a valid priority level.',
    };
  }

  if (category !== undefined && !CATEGORIES.includes(category)) {
    return {
      field: 'category',
      error: 'Please select a valid category.',
    };
  }

  return null;
}

export function createSampleTasks() {
  const now = Date.now();
  return [
    {
      id: generateId(),
      title: 'Finalize Q1 product roadmap presentation',
      completed: false,
      dueDate: addDaysISO(-1),
      priority: 'High',
      category: 'Work',
      createdAt: new Date(now - 1000 * 60 * 60 * 48).toISOString(),
    },
    {
      id: generateId(),
      title: 'Review pull requests for design system update',
      completed: false,
      dueDate: getTodayISO(),
      priority: 'High',
      category: 'Work',
      createdAt: new Date(now - 1000 * 60 * 60 * 24).toISOString(),
    },
    {
      id: generateId(),
      title: 'Complete React performance optimization chapter',
      completed: false,
      dueDate: addDaysISO(2),
      priority: 'Medium',
      category: 'Study',
      createdAt: new Date(now - 1000 * 60 * 60 * 12).toISOString(),
    },
    {
      id: generateId(),
      title: 'Book annual dental checkup appointment',
      completed: false,
      dueDate: addDaysISO(5),
      priority: 'Low',
      category: 'Personal',
      createdAt: new Date(now - 1000 * 60 * 60 * 6).toISOString(),
    },
    {
      id: generateId(),
      title: 'Organize tax receipts and cloud backup folder',
      completed: true,
      dueDate: addDaysISO(-2),
      priority: 'Medium',
      category: 'Other',
      createdAt: new Date(now - 1000 * 60 * 60 * 72).toISOString(),
    },
    {
      id: generateId(),
      title: 'Plan weekend grocery list and meal prep',
      completed: true,
      dueDate: getTodayISO(),
      priority: 'Low',
      category: 'Personal',
      createdAt: new Date(now - 1000 * 60 * 60 * 30).toISOString(),
    },
  ];
}

export function sanitizeTasks(raw) {
  if (!Array.isArray(raw)) return [];
  const seenIds = new Set();

  return raw
    .filter((item) => item && typeof item === 'object' && typeof item.title === 'string')
    .map((item) => {
      let id = typeof item.id === 'string' && item.id.trim() ? item.id.trim() : generateId();
      if (seenIds.has(id)) {
        id = generateId();
      }
      seenIds.add(id);

      const normalizedTitle = normalizeTitle(item.title).slice(0, MAX_TITLE_LENGTH);
      const safeDueDate =
        typeof item.dueDate === 'string' && isValidISODate(item.dueDate)
          ? item.dueDate
          : '';

      return {
        id,
        title: normalizedTitle || 'Untitled task',
        completed: Boolean(item.completed),
        dueDate: safeDueDate,
        priority: PRIORITIES.includes(item.priority) ? item.priority : 'Medium',
        category: CATEGORIES.includes(item.category) ? item.category : 'Other',
        createdAt:
          typeof item.createdAt === 'string' && !Number.isNaN(Date.parse(item.createdAt))
            ? item.createdAt
            : new Date().toISOString(),
      };
    });
}

export function filterAndSortTasks(
  tasks,
  { statusFilter = 'all', categoryFilter = 'all', searchQuery = '', sortBy = 'created-desc' }
) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = tasks.filter((task) => {
    if (statusFilter === 'active' && task.completed) return false;
    if (statusFilter === 'completed' && !task.completed) return false;
    if (statusFilter === 'overdue' && !isTaskOverdue(task)) return false;

    if (categoryFilter !== 'all' && task.category !== categoryFilter) return false;

    if (normalizedQuery && !task.title.toLowerCase().includes(normalizedQuery)) {
      return false;
    }

    return true;
  });

  const sorted = [...filtered];

  sorted.sort((a, b) => {
    switch (sortBy) {
      case 'due-asc': {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        const diff = a.dueDate.localeCompare(b.dueDate);
        if (diff !== 0) return diff;
        return (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
      }
      case 'due-desc': {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        const diff = b.dueDate.localeCompare(a.dueDate);
        if (diff !== 0) return diff;
        return (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
      }
      case 'priority-desc': {
        const diff = (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
        if (diff !== 0) return diff;
        return a.createdAt < b.createdAt ? 1 : -1;
      }
      case 'priority-asc': {
        const diff = (PRIORITY_WEIGHT[a.priority] || 0) - (PRIORITY_WEIGHT[b.priority] || 0);
        if (diff !== 0) return diff;
        return a.createdAt < b.createdAt ? 1 : -1;
      }
      case 'created-asc':
        return a.createdAt > b.createdAt ? 1 : a.createdAt < b.createdAt ? -1 : 0;
      case 'created-desc':
      default:
        return a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0;
    }
  });

  return sorted;
}

export function computeTaskStats(tasks) {
  const categoryCounts = {
    all: tasks.length,
    Work: 0,
    Personal: 0,
    Study: 0,
    Other: 0,
  };

  let completed = 0;
  let overdue = 0;

  for (const task of tasks) {
    if (task.completed) {
      completed += 1;
    } else if (isTaskOverdue(task)) {
      overdue += 1;
    }
    if (categoryCounts[task.category] !== undefined) {
      categoryCounts[task.category] += 1;
    } else {
      categoryCounts.Other += 1;
    }
  }

  const total = tasks.length;
  const active = total - completed;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    total,
    completed,
    active,
    overdue,
    completionRate,
    categoryCounts,
  };
}
