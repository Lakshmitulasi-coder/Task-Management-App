import { Search, X } from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import styles from '../styles/SearchBar.module.css';

export function SearchBar() {
  const { searchQuery, setSearchQuery } = useTasks();

  return (
    <div className={styles.wrapper}>
      <Search size={16} className={styles.searchIcon} aria-hidden="true" />
      <label htmlFor="task-search" className="sr-only">
        Search tasks by title
      </label>
      <input
        id="task-search"
        type="search"
        className={styles.input}
        placeholder="Search tasks by title..."
        value={searchQuery}
        onChange={(event) => setSearchQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && searchQuery) {
            event.preventDefault();
            setSearchQuery('');
          }
        }}
        autoComplete="off"
      />
      {searchQuery && (
        <button
          type="button"
          className={styles.clearButton}
          onClick={() => setSearchQuery('')}
          aria-label="Clear search"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
