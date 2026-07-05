import express from 'express';
import {
  getNotes,
  getNoteById,
  createNote,
  updateNote,
  deleteNote,
  searchNotes,
  getNotesByCategory,
  togglePinNote,
} from '../controllers/noteController.js';
import { validateNote } from '../middleware/validation.js';

const router = express.Router();

// Specific routes first
router.get('/search', searchNotes);
router.get('/category/:category', getNotesByCategory);
router.patch('/pin/:id', togglePinNote);

// General CRUD routes
router.route('/')
  .get(getNotes)
  .post(validateNote, createNote);

router.route('/:id')
  .get(getNoteById)
  .put(validateNote, updateNote)
  .delete(deleteNote);

export default router;
