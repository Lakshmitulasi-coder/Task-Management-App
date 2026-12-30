import { memo, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Folder,
  Pencil,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  MAX_TITLE_LENGTH,
  PRIORITIES,
  formatDueDate,
  validateTaskTitle,
} from '../utils/taskUtils';
import styles from '../styles/TaskItem.module.css';

const PRIORITY_STYLE = {
  High: styles.priorityHigh,
  Medium: styles.priorityMedium,
  Low: styles.priorityLow,
};

const CATEGORY_STYLE = {
  Work: styles.categoryWork,
  Personal: styles.categoryPersonal,
  Study: styles.categoryStudy,
  Other: styles.categoryOther,
};

function TaskItemComponent({ task, onToggle, onUpdate, onRequestDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(task.title);
  const [draftDueDate, setDraftDueDate] = useState(task.dueDate || '');
  const [draftPriority, setDraftPriority] = useState(task.priority);
  const [draftCategory, setDraftCategory] = useState(task.category);
  const [editError, setEditError] = useState('');

  const inputRef = useRef(null);
  const dueDateInputRef = useRef(null);
  const editButtonRef = useRef(null);
  const shouldRestoreFocusRef = useRef(false);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    } else if (!isEditing && shouldRestoreFocusRef.current) {
      shouldRestoreFocusRef.current = false;
      editButtonRef.current?.focus();
    }
  }, [isEditing]);

  const dueInfo = formatDueDate(task.dueDate, task.completed);
  const isOverdue = dueInfo.isOverdue;

  const startEditing = () => {
    setDraftTitle(task.title);
    setDraftDueDate(task.dueDate || '');
    setDraftPriority(task.priority);
    setDraftCategory(task.category);
    setEditError('');
    setIsEditing(true);
  };

  const cancelEditing = () => {
    shouldRestoreFocusRef.current = true;
    setIsEditing(false);
    setEditError('');
  };

  const handleSave = (event) => {
    event.preventDefault();
    const titleError = validateTaskTitle(draftTitle);
    if (titleError) {
      setEditError(titleError);
      inputRef.current?.focus();
      return;
    }

    const result = onUpdate(task.id, {
      title: draftTitle,
      dueDate: draftDueDate,
      priority: draftPriority,
      category: draftCategory,
    });

    if (result && !result.ok) {
      setEditError(result.error);
      if (result.field === 'dueDate') {
        dueDateInputRef.current?.focus();
      } else {
        inputRef.current?.focus();
      }
      return;
    }

    shouldRestoreFocusRef.current = true;
    setIsEditing(false);
    setEditError('');
  };

  const handleEditKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      cancelEditing();
    }
  };

  const statusLabel = task.completed
    ? 'Completed'
    : isOverdue
    ? 'Overdue'
    : 'Active';

  const statusClass = task.completed
    ? styles.statusCompleted
    : isOverdue
    ? styles.statusOverdue
    : styles.statusActive;

  const errorId = `edit-error-${task.id}`;

  return (
    <li
      className={`${styles.item} ${task.completed ? styles.itemCompleted : ''} ${
        isOverdue ? styles.itemOverdue : ''
      }`}
    >
      <button
        type="button"
        role="checkbox"
        aria-checked={task.completed}
        aria-label={
          task.completed
            ? `Mark "${task.title}" as active`
            : `Mark "${task.title}" as completed`
        }
        className={`${styles.checkbox} ${
          task.completed ? styles.checkboxChecked : ''
        }`}
        onClick={() => onToggle(task.id)}
      >
        {task.completed && <Check size={14} strokeWidth={3} aria-hidden="true" />}
      </button>

      {isEditing ? (
        <form
          className={styles.editForm}
          onSubmit={handleSave}
          onKeyDown={handleEditKeyDown}
          noValidate
          aria-label={`Edit task "${task.title}"`}
        >
          <label htmlFor={`edit-title-${task.id}`} className="sr-only">
            Edit task title
          </label>
          <input
            ref={inputRef}
            id={`edit-title-${task.id}`}
            type="text"
            className={`${styles.editInput} ${
              editError ? styles.editInputError : ''
            }`}
            value={draftTitle}
            onChange={(event) => {
              setDraftTitle(event.target.value);
              if (editError) {
                setEditError('');
              }
            }}
            maxLength={MAX_TITLE_LENGTH + 10}
            aria-required="true"
            aria-invalid={Boolean(editError)}
            aria-describedby={editError ? errorId : undefined}
          />

          <div className={styles.editMetaRow}>
            <div className={styles.editDateGroup}>
              <input
                ref={dueDateInputRef}
                type="date"
                aria-label="Edit due date"
                className={styles.editSelect}
                value={draftDueDate}
                onChange={(event) => {
                  setDraftDueDate(event.target.value);
                  if (editError) setEditError('');
                }}
                min="1900-01-01"
                max="2100-12-31"
              />
              {draftDueDate && (
                <button
                  type="button"
                  className={styles.clearDateBtn}
                  onClick={() => setDraftDueDate('')}
                  aria-label="Clear due date"
                  title="Clear due date"
                >
                  <X size={13} aria-hidden="true" />
                </button>
              )}
            </div>
            <select
              aria-label="Edit priority"
              className={styles.editSelect}
              value={draftPriority}
              onChange={(event) => setDraftPriority(event.target.value)}
            >
              {PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
            <select
              aria-label="Edit category"
              className={styles.editSelect}
              value={draftCategory}
              onChange={(event) => setDraftCategory(event.target.value)}
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.editFooter}>
            {editError && (
              <span id={errorId} className={styles.editError} role="alert">
                {editError}
              </span>
            )}
            <div className={styles.editButtons}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={cancelEditing}
              >
                <X size={14} aria-hidden="true" />
                <span>Cancel</span>
              </button>
              <button type="submit" className={styles.saveButton}>
                <Save size={14} aria-hidden="true" />
                <span>Save Changes</span>
              </button>
            </div>
          </div>
        </form>
      ) : (
        <>
          <div className={styles.body}>
            <div className={styles.titleRow}>
              <span
                className={`${styles.title} ${
                  task.completed ? styles.titleCompleted : ''
                }`}
              >
                {task.title}
              </span>
            </div>

            <div className={styles.metaRow} aria-label="Task details">
              <span
                className={`${styles.badge} ${statusClass}`}
                aria-label={`Status: ${statusLabel}`}
              >
                {task.completed ? (
                  <CheckCircle2 size={12} aria-hidden="true" />
                ) : isOverdue ? (
                  <AlertCircle size={12} aria-hidden="true" />
                ) : (
                  <Clock size={12} aria-hidden="true" />
                )}
                <span>{statusLabel}</span>
              </span>

              <span
                className={`${styles.badge} ${
                  PRIORITY_STYLE[task.priority] || styles.priorityMedium
                }`}
                aria-label={`Priority: ${task.priority}`}
              >
                <span className={styles.priorityDot} aria-hidden="true" />
                <span>{task.priority}</span>
              </span>

              <span
                className={`${styles.badge} ${
                  CATEGORY_STYLE[task.category] || styles.categoryOther
                }`}
                aria-label={`Category: ${task.category}`}
              >
                <Folder size={11} aria-hidden="true" />
                <span>{task.category}</span>
              </span>

              <span
                className={`${styles.badge} ${
                  dueInfo.isEmpty
                    ? styles.dueDateEmpty
                    : isOverdue
                    ? styles.dueDateOverdue
                    : dueInfo.isToday && !task.completed
                    ? styles.dueDateToday
                    : styles.dueDate
                }`}
                title={dueInfo.fullDate}
                aria-label={
                  dueInfo.isEmpty
                    ? 'No due date'
                    : isOverdue
                    ? `Due date: ${dueInfo.fullDate} (overdue)`
                    : `Due date: ${dueInfo.fullDate}`
                }
              >
                <Calendar size={12} aria-hidden="true" />
                <span>{dueInfo.label}</span>
              </span>
            </div>
          </div>

          <div className={styles.actions}>
            <button
              ref={editButtonRef}
              type="button"
              className={styles.iconButton}
              onClick={startEditing}
              aria-label={`Edit "${task.title}"`}
              title="Edit task"
            >
              <Pencil size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={`${styles.iconButton} ${styles.deleteButton}`}
              onClick={() => onRequestDelete(task)}
              aria-label={`Delete "${task.title}"`}
              title="Delete task"
            >
              <Trash2 size={16} aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </li>
  );
}

export const TaskItem = memo(TaskItemComponent);
