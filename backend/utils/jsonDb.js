import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_DIR = path.join(__dirname, '../data');
const DB_FILE = path.join(DB_DIR, 'notes.json');

// Ensure DB directory and file exist
const initJSONDb = () => {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2));
    }
  } catch (error) {
    console.error('[JSON DB Error] Failed to initialize JSON Database file:', error.message);
  }
};

export const readJSONNotes = () => {
  initJSONDb();
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('[JSON DB Error] Failed to read JSON notes:', error.message);
    return [];
  }
};

export const writeJSONNotes = (notes) => {
  initJSONDb();
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(notes, null, 2));
  } catch (error) {
    console.error('[JSON DB Error] Failed to write JSON notes:', error.message);
  }
};
