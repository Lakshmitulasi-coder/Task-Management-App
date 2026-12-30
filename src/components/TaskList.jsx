import { useCallback, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  ListChecks,
  PartyPopper,
  RotateCcw,
  SearchX,
  Sparkles,
} from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import { TaskItem } from './TaskItem';
import { ConfirmDialog } from './ConfirmDialog';
import styles from '../styles/TaskList.module.css';

export function TaskList() {
  const {
    tasks,
    filteredTasks,
    statusFilter,
    setStatusFilter,
    categoryFilter,
    searchQuery,
    hasActiveFilters,
    resetFilters,
    toggleTask,
    updateTask,
    deleteTask,
    loadSampleTasks,
  } = useTasks();

  const [taskToDelete, setTaskToDelete] = useState(null);

  const handleRequestDelete = useCallback((task) => {
    setTaskToDelete(task);
  }, []);

  const handleConfirmDelete = useCallback(() => {
    if (taskToDelete) {
      deleteTask(taskToDelete.id);
      setTaskToDelete(null);
    }
  }, [taskToDelete, deleteTask]);

  const handleCancelDelete = useCallback(() => {
    setTaskToDelete(null);
  }, []);

  if (tasks.length === 0) {
    return (
      <div className={styles.emptyState} role="status" aria-live="polite">
        <div className={styles.emptyIllustration} aria-hidden="true">
          <ClipboardList size={32} strokeWidth={1.75} />
        </div>
        <h3 className={styles.emptyTitle}>Your task board is empty</h3>
        <p className={styles.emptyDescription}>
          Add your first task above to start organizing your day, or load a few
          sample tasks to explore Planify.
        </p>
        <button
          type="button"
          className={`${styles.emptyAction} ${styles.emptyActionPrimary}`}
          onClick={loadSampleTasks}
        >
          <Sparkles size={15} aria-hidden="true" />
          <span>Load sample tasks</span>
        </button>
      </div>
    );
  }

  if (filteredTasks.length === 0) {
    const isPureStatusFilter =
      searchQuery.trim() === '' && categoryFilter === 'all';

    if (isPureStatusFilter && statusFilter === 'active') {
      return (
        <div className={styles.emptyState} role="status" aria-live="polite">
          <div className={styles.emptyIllustration} aria-hidden="true">
            <PartyPopper size={32} strokeWidth={1.75} />
          </div>
          <h3 className={styles.emptyTitle}>All active tasks completed</h3>
          <p className={styles.emptyDescription}>
            You&apos;re completely caught up. Add a new task above or review your
            completed items.
          </p>
          <button
            type="button"
            className={styles.emptyAction}
            onClick={() => setStatusFilter('completed')}
          >
            <CheckCircle2 size={15} aria-hidden="true" />
            <span>View completed tasks</span>
          </button>
        </div>
      );
    }

    if (isPureStatusFilter && statusFilter === 'completed') {
      return (
        <div className={styles.emptyState} role="status" aria-live="polite">
          <div className={styles.emptyIllustration} aria-hidden="true">
            <ListChecks size={32} strokeWidth={1.75} />
          </div>
          <h3 className={styles.emptyTitle}>No completed tasks yet</h3>
          <p className={styles.emptyDescription}>
            Check off an active task to track your progress and see it appear
            here.
          </p>
          <button
            type="button"
            className={styles.emptyAction}
            onClick={() => setStatusFilter('active')}
          >
            <ClipboardList size={15} aria-hidden="true" />
            <span>View active tasks</span>
          </button>
        </div>
      );
    }

    if (isPureStatusFilter && statusFilter === 'overdue') {
      return (
        <div className={styles.emptyState} role="status" aria-live="polite">
          <div className={styles.emptyIllustration} aria-hidden="true">
            <CheckCircle2 size={32} strokeWidth={1.75} />
          </div>
          <h3 className={styles.emptyTitle}>No overdue tasks</h3>
          <p className={styles.emptyDescription}>
            Everything is on schedule. Nice work staying ahead of your due
            dates.
          </p>
          <button
            type="button"
            className={styles.emptyAction}
            onClick={() => setStatusFilter('all')}
          >
            <ClipboardList size={15} aria-hidden="true" />
            <span>View all tasks</span>
          </button>
        </div>
      );
    }

    return (
      <div className={styles.emptyState} role="status" aria-live="polite">
        <div className={styles.emptyIllustration} aria-hidden="true">
          <SearchX size={32} strokeWidth={1.75} />
        </div>
        <h3 className={styles.emptyTitle}>No matching tasks found</h3>
        <p className={styles.emptyDescription}>
          Try adjusting your search query, status filter, or selected category
          to see more tasks.
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            className={styles.emptyAction}
            onClick={resetFilters}
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>Reset all filters</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      <ul className={styles.list} aria-label="Task list">
        {filteredTasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onToggle={toggleTask}
            onUpdate={updateTask}
            onRequestDelete={handleRequestDelete}
          />
        ))}
      </ul>

      <ConfirmDialog
        isOpen={Boolean(taskToDelete)}
        title="Delete task?"
        description="This action cannot be undone. Are you sure you want to permanently delete this task?"
        itemPreview={taskToDelete?.title}
        confirmLabel="Delete task"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </>
  );
}
