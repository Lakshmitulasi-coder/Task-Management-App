import { useRef, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Flag,
  Folder,
  Plus,
  PlusCircle,
} from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import {
  CATEGORIES,
  MAX_TITLE_LENGTH,
  PRIORITIES,
  validateTask,
} from '../utils/taskUtils';
import styles from '../styles/TaskForm.module.css';

const DEFAULT_PRIORITY = 'Medium';
const DEFAULT_CATEGORY = 'Work';

export function TaskForm() {
  const { addTask, tasks } = useTasks();

  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState(DEFAULT_PRIORITY);
  const [category, setCategory] = useState(DEFAULT_CATEGORY);
  const [error, setError] = useState('');
  const [errorField, setErrorField] = useState('');

  const titleInputRef = useRef(null);
  const dueDateInputRef = useRef(null);

  const clearError = (field) => {
    if (!error) return;
    if (!field || errorField === field) {
      setError('');
      setErrorField('');
    }
  };

  const handleTitleChange = (event) => {
    const nextValue = event.target.value;
    setTitle(nextValue);
    clearError('title');
  };

  const handleDueDateChange = (event) => {
    setDueDate(event.target.value);
    clearError('dueDate');
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const validation = validateTask(
      { title, dueDate, priority, category },
      tasks
    );

    if (validation) {
      setError(validation.error);
      setErrorField(validation.field);
      if (validation.field === 'dueDate') {
        dueDateInputRef.current?.focus();
      } else {
        titleInputRef.current?.focus();
      }
      return;
    }

    const result = addTask({
      title,
      dueDate,
      priority,
      category,
    });

    if (!result.ok) {
      setError(result.error);
      setErrorField(result.field || 'title');
      if (result.field === 'dueDate') {
        dueDateInputRef.current?.focus();
      } else {
        titleInputRef.current?.focus();
      }
      return;
    }

    setTitle('');
    setDueDate('');
    setPriority(DEFAULT_PRIORITY);
    setCategory(DEFAULT_CATEGORY);
    setError('');
    setErrorField('');
    titleInputRef.current?.focus();
  };

  const remainingChars = MAX_TITLE_LENGTH - title.length;

  return (
    <form
      className={styles.card}
      onSubmit={handleSubmit}
      noValidate
      aria-label="Add new task form"
    >
      <div className={styles.header}>
        <h2 className={styles.heading}>
          <PlusCircle size={17} aria-hidden="true" />
          <span>Add New Task</span>
        </h2>
        {title.length > 0 && (
          <span
            className={`${styles.charCount} ${
              remainingChars <= 20 ? styles.charCountWarning : ''
            }`}
            aria-label={`${title.length} of ${MAX_TITLE_LENGTH} characters used`}
          >
            {title.length}/{MAX_TITLE_LENGTH}
          </span>
        )}
      </div>

      <div className={styles.primaryRow}>
        <label htmlFor="task-title-input" className="sr-only">
          Task title
        </label>
        <input
          ref={titleInputRef}
          id="task-title-input"
          type="text"
          className={`${styles.titleInput} ${
            error && errorField === 'title' ? styles.titleInputError : ''
          }`}
          placeholder="What needs to get done?"
          value={title}
          onChange={handleTitleChange}
          maxLength={MAX_TITLE_LENGTH + 10}
          aria-required="true"
          aria-invalid={Boolean(error && errorField === 'title')}
          aria-describedby={
            error && errorField === 'title' ? 'task-form-error' : undefined
          }
          autoComplete="off"
        />

        <button type="submit" className={styles.addButton}>
          <Plus size={18} strokeWidth={2.5} aria-hidden="true" />
          <span>Add Task</span>
        </button>
      </div>

      {error && (
        <p id="task-form-error" className={styles.errorText} role="alert">
          <AlertCircle size={15} aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}

      <div className={styles.metaRow}>
        <div className={styles.field}>
          <label htmlFor="task-due-date" className={styles.label}>
            <Calendar size={13} aria-hidden="true" />
            <span>Due Date</span>
          </label>
          <input
            ref={dueDateInputRef}
            id="task-due-date"
            type="date"
            className={`${styles.control} ${
              error && errorField === 'dueDate' ? styles.titleInputError : ''
            }`}
            value={dueDate}
            onChange={handleDueDateChange}
            min="1900-01-01"
            max="2100-12-31"
            aria-invalid={Boolean(error && errorField === 'dueDate')}
            aria-describedby={
              error && errorField === 'dueDate' ? 'task-form-error' : undefined
            }
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="task-priority" className={styles.label}>
            <Flag size={13} aria-hidden="true" />
            <span>Priority</span>
          </label>
          <select
            id="task-priority"
            className={styles.control}
            value={priority}
            onChange={(event) => {
              setPriority(event.target.value);
              clearError('priority');
            }}
          >
            {PRIORITIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="task-category" className={styles.label}>
            <Folder size={13} aria-hidden="true" />
            <span>Category</span>
          </label>
          <select
            id="task-category"
            className={styles.control}
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              clearError('category');
            }}
          >
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>
    </form>
  );
}
