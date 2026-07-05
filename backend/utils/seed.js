import mongoose from 'mongoose';
import { readJSONNotes, writeJSONNotes } from './jsonDb.js';

const mockNotes = [
  {
    title: "💡 Project Ideas & Brainstorming",
    description: "1. Build a full-stack Notes App with glassmorphic design and custom CSS variables.\n2. Design a collaborative real-time Kanban board.\n3. Create a CSS utility tool for generating gradients and shadows.",
    category: "Work",
    color: "#cba6f7", // lavender
    priority: "High",
    pinned: true,
  },
  {
    title: "🛒 Weekly Groceries",
    description: "- Organic Avocados (x4)\n- Almond milk (unsweetened)\n- Chia seeds & Flaxseeds\n- Greek yogurt\n- Whole wheat sourdough bread\n- Fresh blueberries & strawberries",
    category: "Personal",
    color: "#a6e3a1", // pastel green
    priority: "Medium",
    pinned: false,
  },
  {
    title: "📚 Learning Resources: Next.js",
    description: "Explore Server Component rendering patterns, routing mechanisms (App Router), parallel & intercepting routes, and Server Actions for data mutation. Check Vercel's official documentation and learn about hydration optimizations.",
    category: "Study",
    color: "#89b4fa", // pastel blue
    priority: "High",
    pinned: false,
  },
  {
    title: "🧘 Daily Habits & Reminders",
    description: "Morning Routine:\n- Drink 500ml water\n- 10 minutes deep breathing / meditation\n- Plan top 3 tasks for the day\n\nEvening Routine:\n- Read 10 pages of a book\n- Screen-free time 30 mins before sleep",
    category: "Personal",
    color: "#f9e2af", // pastel yellow
    priority: "Low",
    pinned: false,
  },
  {
    title: "🎨 Palette Ideas for UI Design",
    description: "Check out these modern Catppuccin HSL colors:\n- Dark Background: #1e1e2e (Mocha)\n- Lavender Accent: #cba6f7\n- Peach Accent: #fab387\n- Rosewater Accent: #f5e0dc",
    category: "Work",
    color: "#f38ba8", // pastel rose
    priority: "Low",
    pinned: false,
  },
];

export const seedDatabase = async () => {
  const isMongooseConnected = mongoose.connection.readyState === 1;

  if (isMongooseConnected) {
    try {
      const count = await Note.countDocuments();
      if (count === 0) {
        console.log('[Database Seed] Mongoose: No notes found. Seeding initial notes...');
        await Note.insertMany(mockNotes);
        console.log('[Database Seed] Mongoose: Successfully seeded 5 notes.');
      }
    } catch (error) {
      console.error(`[Database Seed Error] Mongoose seed failed: ${error.message}`);
    }
  } else {
    try {
      const notes = readJSONNotes();
      if (notes.length === 0) {
        console.log('[Database Seed] JSON File: No notes found. Seeding initial notes...');
        // Add random IDs and timestamps to match Note structure
        const seededNotes = mockNotes.map((n, i) => ({
          ...n,
          _id: `seed_${i + 1}`,
          createdAt: new Date(Date.now() - i * 3600000).toISOString(),
          updatedAt: new Date(Date.now() - i * 3600000).toISOString(),
        }));
        writeJSONNotes(seededNotes);
        console.log('[Database Seed] JSON File: Successfully seeded 5 notes.');
      }
    } catch (error) {
      console.error(`[Database Seed Error] JSON seed failed: ${error.message}`);
    }
  }
};
