import axios from 'axios';

// Create Axios instance
const apiClient = axios.create({
  baseURL: '',
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Helper for Local Storage mock database
const getLocalStorageNotes = () => {
  const notes = localStorage.getItem('aura_notes_fallback');
  if (!notes) {
    // Default seed notes for Local Storage
    const defaultNotes = [
      {
        _id: 'local_1',
        title: "💡 Welcome to Aura Notes (Offline Mode)",
        description: "It looks like the backend server is offline or MongoDB is not running, so we've automatically enabled Local Storage fallback mode!\n\nAll your notes will be saved directly inside your browser's local storage. Once you start the backend server, refresh to sync automatically.",
        category: "System",
        color: "#cba6f7",
        priority: "High",
        pinned: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: 'local_2',
        title: "🛒 Shopping Checklist",
        description: "- Organic apples\n- Whole wheat bread\n- Spinach\n- Coffee beans",
        category: "Personal",
        color: "#a6e3a1",
        priority: "Medium",
        pinned: false,
        createdAt: new Date(Date.now() - 3600000).toISOString(),
        updatedAt: new Date(Date.now() - 3600000).toISOString()
      }
    ];
    localStorage.setItem('aura_notes_fallback', JSON.stringify(defaultNotes));
    return defaultNotes;
  }
  return JSON.parse(notes);
};

const saveLocalStorageNotes = (notes) => {
  localStorage.setItem('aura_notes_fallback', JSON.stringify(notes));
};

// State flag to inform components if they're in offline fallback mode
let isOfflineMode = false;

export const getOfflineStatus = () => isOfflineMode;

// Global request runner that falls back to Local Storage on network failures
const runRequest = async (apiCall, fallbackCall) => {
  try {
    const response = await apiCall();
    isOfflineMode = false;
    return response.data;
  } catch (error) {
    // If it's a network error (server is down)
    if (!error.response || error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
      console.warn('[API Service] Backend server unreachable. Falling back to client-side Local Storage.', error);
      isOfflineMode = true;
      return fallbackCall();
    }
    throw error;
  }
};

const noteService = {
  // Fetch all notes (with search, filter, sorting)
  getAllNotes: async (params = {}) => {
    return runRequest(
      () => apiClient.get('/api/notes', { params }),
      () => {
        let notes = getLocalStorageNotes();
        const { category, priority, sortBy, q } = params;

        // Filter category
        if (category && category !== 'All') {
          notes = notes.filter(n => n.category.toLowerCase() === category.toLowerCase());
        }

        // Filter priority
        if (priority && priority !== 'All') {
          notes = notes.filter(n => n.priority === priority);
        }

        // Search query
        if (q) {
          const query = q.toLowerCase();
          notes = notes.filter(n => 
            n.title.toLowerCase().includes(query) || 
            n.description.toLowerCase().includes(query) ||
            n.category.toLowerCase().includes(query)
          );
        }

        // Sort
        notes.sort((a, b) => {
          // Pinned notes always first
          if (a.pinned && !b.pinned) return -1;
          if (!a.pinned && b.pinned) return 1;

          if (sortBy === 'oldest') {
            return new Date(a.createdAt) - new Date(b.createdAt);
          } else if (sortBy === 'alphabetical') {
            return a.title.localeCompare(b.title);
          } else {
            // default newest
            return new Date(b.createdAt) - new Date(a.createdAt);
          }
        });

        return notes;
      }
    );
  },

  // Get note by ID
  getNoteById: async (id) => {
    return runRequest(
      () => apiClient.get(`/api/notes/${id}`),
      () => {
        const notes = getLocalStorageNotes();
        const note = notes.find(n => n._id === id);
        if (!note) throw new Error('Note not found in Local Storage');
        return note;
      }
    );
  },

  // Create a new note
  createNote: async (noteData) => {
    return runRequest(
      () => apiClient.post('/api/notes', noteData),
      () => {
        const notes = getLocalStorageNotes();
        const newNote = {
          _id: 'local_' + Math.random().toString(36).substr(2, 9),
          title: noteData.title,
          description: noteData.description,
          category: noteData.category || 'General',
          color: noteData.color || '#cba6f7',
          priority: noteData.priority || 'Medium',
          pinned: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        notes.push(newNote);
        saveLocalStorageNotes(notes);
        return newNote;
      }
    );
  },

  // Update existing note
  updateNote: async (id, noteData) => {
    return runRequest(
      () => apiClient.put(`/api/notes/${id}`, noteData),
      () => {
        const notes = getLocalStorageNotes();
        const idx = notes.findIndex(n => n._id === id);
        if (idx === -1) throw new Error('Note not found in Local Storage');
        
        const updated = {
          ...notes[idx],
          ...noteData,
          updatedAt: new Date().toISOString()
        };
        notes[idx] = updated;
        saveLocalStorageNotes(notes);
        return updated;
      }
    );
  },

  // Delete note
  deleteNote: async (id) => {
    return runRequest(
      () => apiClient.delete(`/api/notes/${id}`),
      () => {
        let notes = getLocalStorageNotes();
        notes = notes.filter(n => n._id !== id);
        saveLocalStorageNotes(notes);
        return { success: true };
      }
    );
  },

  // Toggle Pin note
  togglePin: async (id) => {
    return runRequest(
      () => apiClient.patch(`/api/notes/pin/${id}`),
      () => {
        const notes = getLocalStorageNotes();
        const idx = notes.findIndex(n => n._id === id);
        if (idx === -1) throw new Error('Note not found in Local Storage');
        
        notes[idx].pinned = !notes[idx].pinned;
        notes[idx].updatedAt = new Date().toISOString();
        saveLocalStorageNotes(notes);
        return notes[idx];
      }
    );
  }
};

export default noteService;
