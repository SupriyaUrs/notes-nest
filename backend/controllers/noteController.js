import Note from '../models/Note.js';
import mongoose from 'mongoose';
import { readJSONNotes, writeJSONNotes } from '../utils/jsonDb.js';

// Helper to check MongoDB connection status
const isDbConnected = () => mongoose.connection.readyState === 1;

// @desc    Get all notes (with optional category/priority filtering, searching, and sorting)
// @route   GET /api/notes
// @access  Public
export const getNotes = async (req, res, next) => {
  try {
    const { category, priority, sortBy, q } = req.query;

    if (!isDbConnected()) {
      console.log('[Controller Fallback] DB disconnected. Fetching notes from JSON file database.');
      let notes = readJSONNotes();

      // Filter by category
      if (category && category !== 'All') {
        notes = notes.filter((n) => n.category.toLowerCase() === category.toLowerCase());
      }

      // Filter by priority
      if (priority && priority !== 'All') {
        notes = notes.filter((n) => n.priority === priority);
      }

      // Search query
      if (q) {
        const query = q.toLowerCase();
        notes = notes.filter(
          (n) =>
            n.title.toLowerCase().includes(query) ||
            n.description.toLowerCase().includes(query) ||
            n.category.toLowerCase().includes(query)
        );
      }

      // Sort notes (pinned notes always at the top)
      notes.sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;

        if (sortBy === 'oldest') {
          return new Date(a.createdAt) - new Date(b.createdAt);
        } else if (sortBy === 'alphabetical') {
          return a.title.localeCompare(b.title);
        } else {
          // Default: newest first
          return new Date(b.createdAt) - new Date(a.createdAt);
        }
      });

      return res.status(200).json(notes);
    }

    // Mongoose execution (standard path)
    const queryObj = {};

    if (category && category !== 'All') {
      queryObj.category = { $regex: new RegExp(`^${category}$`, 'i') };
    }

    if (priority && priority !== 'All') {
      queryObj.priority = priority;
    }

    if (q) {
      queryObj.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } },
      ];
    }

    let sortCriteria = { pinned: -1 };
    if (sortBy === 'oldest') {
      sortCriteria.createdAt = 1;
    } else if (sortBy === 'alphabetical') {
      sortCriteria.title = 1;
    } else {
      sortCriteria.createdAt = -1;
    }

    const notes = await Note.find(queryObj).sort(sortCriteria);
    res.status(200).json(notes);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single note by ID
// @route   GET /api/notes/:id
// @access  Public
export const getNoteById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isDbConnected()) {
      console.log('[Controller Fallback] DB disconnected. Fetching note by ID from JSON database.');
      const notes = readJSONNotes();
      const note = notes.find((n) => n._id === id);
      if (!note) {
        return res.status(404).json({ success: false, message: 'Note not found' });
      }
      return res.status(200).json(note);
    }

    const note = await Note.findById(id);
    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found',
      });
    }
    res.status(200).json(note);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new note
// @route   POST /api/notes
// @access  Public
export const createNote = async (req, res, next) => {
  try {
    const { title, description, category, color, priority } = req.body;

    if (!isDbConnected()) {
      console.log('[Controller Fallback] DB disconnected. Creating note in JSON database.');
      const notes = readJSONNotes();
      
      const newNote = {
        _id: 'json_' + Math.random().toString(36).substr(2, 9),
        title,
        description,
        category: category || 'General',
        color: color || '#cba6f7',
        priority: priority || 'Medium',
        pinned: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      notes.push(newNote);
      writeJSONNotes(notes);
      return res.status(201).json(newNote);
    }

    const newNote = await Note.create({
      title,
      description,
      category: category || 'General',
      color: color || '#cba6f7',
      priority: priority || 'Medium',
      pinned: false,
    });

    res.status(201).json(newNote);
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing note
// @route   PUT /api/notes/:id
// @access  Public
export const updateNote = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, category, color, priority, pinned } = req.body;

    if (!isDbConnected()) {
      console.log('[Controller Fallback] DB disconnected. Updating note in JSON database.');
      const notes = readJSONNotes();
      const idx = notes.findIndex((n) => n._id === id);
      if (idx === -1) {
        return res.status(404).json({ success: false, message: 'Note not found' });
      }

      notes[idx] = {
        ...notes[idx],
        title: title !== undefined ? title : notes[idx].title,
        description: description !== undefined ? description : notes[idx].description,
        category: category !== undefined ? category : notes[idx].category,
        color: color !== undefined ? color : notes[idx].color,
        priority: priority !== undefined ? priority : notes[idx].priority,
        pinned: pinned !== undefined ? pinned : notes[idx].pinned,
        updatedAt: new Date().toISOString(),
      };

      writeJSONNotes(notes);
      return res.status(200).json(notes[idx]);
    }

    const note = await Note.findById(id);
    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found',
      });
    }

    note.title = title !== undefined ? title : note.title;
    note.description = description !== undefined ? description : note.description;
    note.category = category !== undefined ? category : note.category;
    note.color = color !== undefined ? color : note.color;
    note.priority = priority !== undefined ? priority : note.priority;
    note.pinned = pinned !== undefined ? pinned : note.pinned;

    const updatedNote = await note.save();
    res.status(200).json(updatedNote);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a note
// @route   DELETE /api/notes/:id
// @access  Public
export const deleteNote = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isDbConnected()) {
      console.log('[Controller Fallback] DB disconnected. Deleting note from JSON database.');
      let notes = readJSONNotes();
      const initialLength = notes.length;
      notes = notes.filter((n) => n._id !== id);
      
      if (notes.length === initialLength) {
        return res.status(404).json({ success: false, message: 'Note not found' });
      }

      writeJSONNotes(notes);
      return res.status(200).json({
        success: true,
        message: 'Note deleted successfully',
      });
    }

    const note = await Note.findById(id);
    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found',
      });
    }

    await note.deleteOne();
    res.status(200).json({
      success: true,
      message: 'Note deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Search notes
// @route   GET /api/notes/search
// @access  Public
export const searchNotes = async (req, res, next) => {
  try {
    const { q } = req.query;

    if (!isDbConnected()) {
      console.log('[Controller Fallback] DB disconnected. Searching in JSON database.');
      let notes = readJSONNotes();
      if (q) {
        const query = q.toLowerCase();
        notes = notes.filter(
          (n) =>
            n.title.toLowerCase().includes(query) ||
            n.description.toLowerCase().includes(query) ||
            n.category.toLowerCase().includes(query)
        );
      }
      notes.sort((a, b) => (a.pinned && !b.pinned ? -1 : !a.pinned && b.pinned ? 1 : new Date(b.createdAt) - new Date(a.createdAt)));
      return res.status(200).json(notes);
    }

    if (!q) {
      const notes = await Note.find({}).sort({ pinned: -1, createdAt: -1 });
      return res.status(200).json(notes);
    }

    const notes = await Note.find({
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } },
      ],
    }).sort({ pinned: -1, createdAt: -1 });

    res.status(200).json(notes);
  } catch (error) {
    next(error);
  }
};

// @desc    Filter notes by category
// @route   GET /api/notes/category/:category
// @access  Public
export const getNotesByCategory = async (req, res, next) => {
  try {
    const { category } = req.params;

    if (!isDbConnected()) {
      console.log('[Controller Fallback] DB disconnected. Filtering category in JSON database.');
      let notes = readJSONNotes();
      notes = notes.filter((n) => n.category.toLowerCase() === category.toLowerCase());
      notes.sort((a, b) => (a.pinned && !b.pinned ? -1 : !a.pinned && b.pinned ? 1 : new Date(b.createdAt) - new Date(a.createdAt)));
      return res.status(200).json(notes);
    }

    const notes = await Note.find({
      category: { $regex: new RegExp(`^${category}$`, 'i') },
    }).sort({ pinned: -1, createdAt: -1 });

    res.status(200).json(notes);
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle pin status on note
// @route   PATCH /api/notes/pin/:id
// @access  Public
export const togglePinNote = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isDbConnected()) {
      console.log('[Controller Fallback] DB disconnected. Toggling pin state in JSON database.');
      const notes = readJSONNotes();
      const idx = notes.findIndex((n) => n._id === id);
      if (idx === -1) {
        return res.status(404).json({ success: false, message: 'Note not found' });
      }

      notes[idx].pinned = !notes[idx].pinned;
      notes[idx].updatedAt = new Date().toISOString();
      writeJSONNotes(notes);
      return res.status(200).json(notes[idx]);
    }

    const note = await Note.findById(id);
    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found',
      });
    }

    note.pinned = !note.pinned;
    const updatedNote = await note.save();
    res.status(200).json(updatedNote);
  } catch (error) {
    next(error);
  }
};
