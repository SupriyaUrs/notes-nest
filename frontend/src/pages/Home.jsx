import React, { useState, useEffect } from 'react';
import { useLocation, useSearchParams, Link } from 'react-router-dom';
import { IoAddOutline, IoFunnelOutline, IoSwapVerticalOutline, IoCloseCircleOutline, IoDocumentTextOutline } from 'react-icons/io5';
import noteService from '../services/api';
import NoteCard from '../components/NoteCard';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal';
import { useNotification } from '../context/NotificationContext';

const Home = ({ searchQuery = '', setSearchQuery = () => {} }) => {
  const { showToast } = useNotification();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // State
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [rawNotes, setRawNotes] = useState([]);
  
  // Modal State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState(null);

  // Sync search query from URL if present (e.g. redirected from other page)
  useEffect(() => {
    const qParam = searchParams.get('q');
    if (qParam !== null && qParam !== searchQuery) {
      setSearchQuery(qParam);
    }
  }, [searchParams]);

  // Fetch categories present in existing notes to build dynamic filters
  const [categories, setCategories] = useState(['All', 'Work', 'Personal', 'Study']);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const params = {
        sortBy,
        q: searchQuery,
        category: categoryFilter,
        priority: priorityFilter,
      };
      
      const data = await noteService.getAllNotes(params);
      setNotes(data);

      // Collect all unique categories from notes to augment the dynamic filter tabs
      const rawData = await noteService.getAllNotes({ sortBy: 'newest' });
      setRawNotes(rawData);
      const uniqueCats = new Set(['All', 'Work', 'Personal', 'Study']);
      rawData.forEach(note => {
        if (note.category) {
          // Capitalize category names nicely
          const capCat = note.category.charAt(0).toUpperCase() + note.category.slice(1);
          uniqueCats.add(capCat);
        }
      });
      setCategories(Array.from(uniqueCats));
    } catch (error) {
      console.error('Error fetching notes:', error);
      showToast('Failed to fetch notes. Please check database connection.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch when filter, sorting or search query changes
  useEffect(() => {
    fetchNotes();
  }, [categoryFilter, priorityFilter, sortBy, searchQuery]);

  // Handle Pin Toggle
  const handlePinToggle = async (id) => {
    try {
      const updatedNote = await noteService.togglePin(id);
      showToast(updatedNote.pinned ? 'Note pinned to top!' : 'Note unpinned.', 'success');
      
      // Update state locally
      setNotes((prevNotes) =>
        prevNotes
          .map((n) => (n._id === id ? updatedNote : n))
          .sort((a, b) => {
            if (a.pinned && !b.pinned) return -1;
            if (!a.pinned && b.pinned) return 1;
            if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
            if (sortBy === 'alphabetical') return a.title.localeCompare(b.title);
            return new Date(b.createdAt) - new Date(a.createdAt);
          })
      );
    } catch (error) {
      showToast('Could not pin note.', 'error');
    }
  };

  // Handle Delete Confirmation
  const handleDeleteClick = (note) => {
    setNoteToDelete(note);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!noteToDelete) return;
    try {
      await noteService.deleteNote(noteToDelete._id);
      showToast('Note deleted successfully', 'success');
      setNotes((prev) => prev.filter((n) => n._id !== noteToDelete._id));
      setDeleteModalOpen(false);
      setNoteToDelete(null);
    } catch (error) {
      showToast('Failed to delete note.', 'error');
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchParams({});
  };

  const getCategoryCount = (cat) => {
    if (cat === 'All') return rawNotes.length;
    return rawNotes.filter(n => n.category && n.category.toLowerCase() === cat.toLowerCase()).length;
  };

  return (
    <div className="container dashboard-page">
      {/* Category Tabs Row */}
      <div className="categories-row">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`category-tab ${categoryFilter === cat ? 'active' : ''}`}
          >
            <span>{cat}</span>
            <span className="tab-count">{getCategoryCount(cat)}</span>
          </button>
        ))}
      </div>

      {/* Filters & Sorting Toolbar */}
      <div className="toolbar glass">
        <div className="filter-group">
          <IoFunnelOutline className="toolbar-icon" size={16} />
          <span className="toolbar-label">Priority:</span>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="toolbar-select"
          >
            <option value="All">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        <div className="filter-group">
          <IoSwapVerticalOutline className="toolbar-icon" size={16} />
          <span className="toolbar-label">Sort By:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="toolbar-select"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="alphabetical">Alphabetical</option>
          </select>
        </div>
      </div>

      {/* Search status header */}
      {searchQuery && (
        <div className="search-status">
          <span>
            Search results for "<strong>{searchQuery}</strong>" ({notes.length} found)
          </span>
          <button onClick={clearSearch} className="btn-clear-search">
            <IoCloseCircleOutline size={18} />
            <span>Clear Search</span>
          </button>
        </div>
      )}

      {/* Notes Display */}
      {loading ? (
        <div className="grid-notes">
          {[1, 2, 3].map((n) => (
            <div key={n} className="glass skeleton-card">
              <div className="skeleton-line skeleton-header"></div>
              <div className="skeleton-line skeleton-title"></div>
              <div className="skeleton-line skeleton-body"></div>
              <div className="skeleton-line skeleton-body-short"></div>
              <div className="skeleton-line skeleton-footer"></div>
            </div>
          ))}
        </div>
      ) : notes.length > 0 ? (
        <div className="grid-notes">
          {notes.map((note) => (
            <NoteCard
              key={note._id}
              note={note}
              onPinToggle={handlePinToggle}
              onDeleteClick={handleDeleteClick}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="glass empty-state">
          <div className="empty-state-illustration">
            <svg viewBox="0 0 200 200" width="160" height="160">
              <rect x="50" y="40" width="100" height="130" rx="16" fill="var(--border-color)" opacity="0.5" />
              <rect x="62" y="30" width="100" height="130" rx="16" fill="var(--border-color)" />
              <line x1="82" y1="65" x2="142" y2="65" stroke="var(--text-muted)" strokeWidth="4" strokeLinecap="round" />
              <line x1="82" y1="85" x2="142" y2="85" stroke="var(--text-muted)" strokeWidth="4" strokeLinecap="round" />
              <line x1="82" y1="105" x2="122" y2="105" stroke="var(--text-muted)" strokeWidth="4" strokeLinecap="round" />
              <circle cx="150" cy="140" r="22" fill="var(--color-lavender)" opacity="0.8" />
              <path d="M150 132 V148 M142 140 H158" stroke="var(--bg-app)" strokeWidth="4" strokeLinecap="round" />
            </svg>
          </div>
          <h2>No notes found</h2>
          <p>
            {searchQuery || categoryFilter !== 'All' || priorityFilter !== 'All'
              ? "We couldn't find any notes matching your search or filters. Try adjusting your settings!"
              : "Organize your life in one place. Write down project proposals, meeting drafts, grocery schedules, and daily guidelines."}
          </p>
          <div className="empty-state-actions">
            {searchQuery || categoryFilter !== 'All' || priorityFilter !== 'All' ? (
              <button
                onClick={() => {
                  setCategoryFilter('All');
                  setPriorityFilter('All');
                  clearSearch();
                }}
                className="btn btn-secondary"
              >
                Reset All Filters
              </button>
            ) : (
              <Link to="/add" className="btn btn-primary">
                <IoAddOutline size={20} />
                <span>Create Your First Note</span>
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        noteTitle={noteToDelete ? noteToDelete.title : ''}
      />

      {/* Floating Action Button (Sunset FAB) */}
      <Link to="/add" className="fab" title="Create a new note">
        <IoAddOutline size={28} />
      </Link>

      <style>{`
        .dashboard-page {
          padding-top: 2rem;
          padding-bottom: 3rem;
        }

        .categories-row {
          display: flex;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
          overflow-x: auto;
          padding-bottom: 0.5rem;
          /* Hide scrollbar */
          -ms-overflow-style: none;
          scrollbar-width: none;
        }

        .categories-row::-webkit-scrollbar {
          display: none;
        }

        .category-tab {
          padding: 0.55rem 1.25rem;
          border-radius: 20px;
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          color: var(--text-secondary);
          font-weight: 600;
          font-size: 0.9rem;
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
        }

        .category-tab:hover {
          background: var(--border-color);
          color: var(--text-primary);
        }

        .category-tab.active {
          background: linear-gradient(135deg, var(--color-lavender), var(--color-blue));
          color: #1e1e2e;
          border-color: transparent;
        }

        .tab-count {
          font-size: 0.75rem;
          background: var(--bg-app);
          padding: 2px 7px;
          border-radius: 8px;
          color: var(--text-secondary);
          font-weight: 700;
          transition: all 0.2s;
        }

        .category-tab.active .tab-count {
          background: #1e1e2e;
          color: var(--color-lavender);
        }

        .toolbar {
          display: flex;
          gap: 1.5rem;
          padding: 0.85rem 1.5rem;
          border-radius: 16px;
          margin-bottom: 1.5rem;
          align-items: center;
          flex-wrap: wrap;
        }

        .filter-group {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .toolbar-icon {
          color: var(--text-muted);
        }

        .toolbar-label {
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--text-secondary);
        }

        .toolbar-select {
          background: var(--bg-input);
          border: 1px solid var(--border-color);
          color: var(--text-primary);
          padding: 0.45rem 1.75rem 0.45rem 0.75rem;
          border-radius: 10px;
          font-size: 0.85rem;
          font-weight: 500;
          cursor: pointer;
          transition: border-color 0.2s;
        }

        .toolbar-select:focus {
          border-color: var(--color-lavender);
        }

        .search-status {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: rgba(203, 166, 247, 0.08);
          border: 1px dashed rgba(203, 166, 247, 0.2);
          border-radius: 12px;
          padding: 0.75rem 1.25rem;
          margin-bottom: 1.5rem;
          font-size: 0.9rem;
          color: var(--text-secondary);
        }

        .btn-clear-search {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          background: none;
          border: none;
          color: var(--color-rose);
          font-weight: 600;
          cursor: pointer;
          font-size: 0.85rem;
        }

        .btn-clear-search:hover {
          opacity: 0.8;
        }

        /* Empty State */
        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 4rem 2rem;
          border-radius: 24px;
          text-align: center;
          margin: 1.5rem 0;
        }

        .empty-state-illustration {
          margin-bottom: 1.5rem;
          animation: float 4s ease-in-out infinite;
        }

        .empty-state h2 {
          font-size: 1.75rem;
          margin-bottom: 0.5rem;
        }

        .empty-state p {
          max-width: 460px;
          color: var(--text-secondary);
          line-height: 1.6;
          font-size: 0.95rem;
          margin-bottom: 2rem;
        }

        .empty-state-actions {
          display: flex;
          gap: 1rem;
        }

        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
          100% { transform: translateY(0px); }
        }

        /* Skeleton loader */
        .skeleton-card {
          border-radius: 16px;
          padding: 1.25rem;
          height: 250px;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          position: relative;
          overflow: hidden;
        }

        .skeleton-card::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.05), transparent);
          animation: skeleton-sweep 1.6s infinite;
        }

        [data-theme="light"] .skeleton-card::after {
          background: linear-gradient(90deg, transparent, rgba(0,0,0,0.03), transparent);
        }

        .skeleton-line {
          background: var(--border-color);
          border-radius: 4px;
        }

        .skeleton-header { width: 35%; height: 18px; border-radius: 8px; }
        .skeleton-title { width: 75%; height: 24px; margin-top: 0.5rem; }
        .skeleton-body { width: 100%; height: 14px; }
        .skeleton-body-short { width: 60%; height: 14px; }
        .skeleton-footer { width: 100%; height: 32px; border-top: 1px solid var(--border-color); margin-top: auto; }

        @keyframes skeleton-sweep {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }

        @media (max-width: 768px) {
          .toolbar {
            flex-direction: column;
            align-items: stretch;
            gap: 0.75rem;
          }
          .filter-group {
            justify-content: space-between;
          }
        }
      `}</style>
    </div>
  );
};

export default Home;
