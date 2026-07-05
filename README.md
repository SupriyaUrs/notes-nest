# Aura Notes - Full Stack Notes Application

Aura Notes is a premium, modern full-stack notes application built with React, Node.js, Express, and MongoDB. It features a responsive layout, clean architecture, reusable components, and a robust dual-database fallback system.

---

## ✨ Features

- **Modern Glassmorphic UI**: Vibrant, responsive card layout with custom animations and hover effects.
- **Light & Dark Theme**: Sleek theme toggle that updates variables globally across the styling layer.
- **Create & Manage Notes**: Assign Title, description content, Category, custom Note Accent Colors, and Priority Levels (Low, Medium, High).
- **Pin/Unpin Notes**: Pin notes to float them automatically to the top of your dashboard.
- **Dynamic Search**: Instant searching across notes titles, descriptions, and categories.
- **Filters & Sorting**: Filter notes dynamically by Category tags or Priority. Sort by Newest, Oldest, or Alphabetically.
- **Delete Confirmation Modal**: Keyboard-accessible dialog to verify note deletions.
- **Dual Fallback Mechanisms**:
  - **Client-Side Fallback**: If the Express backend is offline, the React frontend automatically switches to Local Storage, keeping notes fully functional.
  - **Backend-Side Fallback**: If MongoDB is not running on start, the Express backend automatically switches to a local file database (`backend/data/notes.json`) so that the REST APIs still work out-of-the-box.
- **Auto-Seeding**: Seeds initial mock notes if the database/file is empty so the dashboard is immediately populated.
- **Real-Time Toast Notifications**: Floating alerts for additions, updates, deletions, and error messages.

---

## 🚀 Tech Stack

### Frontend
- **React.js (Vite)**
- **React Router DOM**
- **Axios**
- **React Icons**
- **Vanilla CSS3** (Variables, glassmorphism, responsive grid)

### Backend
- **Node.js & Express.js**
- **MongoDB & Mongoose**
- **dotenv**
- **CORS**
- **Nodemon** (Development hot-reloads)

---

## 📁 Folder Structure

```text
notes-app/
├── backend/
│   ├── config/          # MongoDB configuration & connection
│   ├── controllers/     # Route logic handlers (Mongoose & JSON fallbacks)
│   ├── data/            # JSON file fallback storage directory
│   ├── middleware/      # Schema validation and global error handling
│   ├── models/          # Mongoose Note Schema
│   ├── routes/          # Express route registrations
│   ├── utils/           # Database seed script & JSON DB file handlers
│   ├── .env             # Environment variables configurations
│   ├── package.json     # Node script configuration
│   ├── server.js        # Server entry point
│   └── test-api.js      # Automated smoke test suite
│
└── frontend/
    ├── src/
    │   ├── assets/      # Static assets
    │   ├── components/  # Reusable UI (Navbar, Card, Modal, Toggle)
    │   ├── context/     # Theme & Toast notifications providers
    │   ├── pages/       # Page views (Home, Add, Edit, View, NotFound)
    │   ├── services/    # Axios client wrapper & LocalStorage fallbacks
    │   ├── styles/      # Global CSS stylesheet design system
    │   ├── App.jsx      # Main layout router
    │   └── main.jsx     # Virtual DOM mount point
    ├── index.html       # HTML entry point (contains Google Fonts)
    ├── package.json     # React client configuration
    └── vite.config.js   # Vite server settings and backend API proxy
```

---

## ⚙️ Environment Variables

Create a file named `.env` in the `backend/` folder:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/notes-app
# Or configure a MongoDB Atlas URI:
# MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/notes-app?retryWrites=true&w=majority
```

---

## 🛠️ Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) installed locally (v18+ recommended)
- [MongoDB](https://www.mongodb.com/) (Optional: the backend automatically falls back to standard file-based storage if MongoDB is down)

### Steps

1. **Clone the repository and enter the folder**:
   ```bash
   cd notes-app
   ```

2. **Setup the Backend**:
   ```bash
   cd backend
   # Create and configure .env
   npm install
   npm run dev
   ```

3. **Setup the Frontend**:
   ```bash
   cd ../frontend
   npm install
   npm run dev
   ```

4. **Verify Endpoint Health (Sanity check)**:
   In the `backend` folder, run the automated integration test:
   ```bash
   node test-api.js
   ```

---

## 🔌 API Endpoints

All backend endpoints are mounted under `/api/notes`:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **GET** | `/api/notes` | Fetch all notes (supports query params `q`, `category`, `priority`, `sortBy`) |
| **GET** | `/api/notes/:id` | Fetch details of a single note by ID |
| **POST** | `/api/notes` | Create a new note |
| **PUT** | `/api/notes/:id` | Update an existing note |
| **DELETE** | `/api/notes/:id` | Delete a note by ID |
| **GET** | `/api/notes/search?q=` | Search notes case-insensitively |
| **GET** | `/api/notes/category/:category` | Fetch notes matching a category |
| **PATCH** | `/api/notes/pin/:id` | Toggle note pinned status |

---

## 🔮 Future Improvements

1. **User Authentication**: Secure routes using JSON Web Tokens (JWT) and bcrypt hashing.
2. **Markdown Preview**: Render descriptions using markdown parsers so users can write rich-text checklists and headers.
3. **Note Archiving**: Add an archive bucket to keep the active dashboard uncluttered.
4. **Rich Attachments**: Support uploading images, drawings, or voice notes.
