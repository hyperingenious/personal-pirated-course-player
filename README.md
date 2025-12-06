# 🎬 CourseFlow - Personal Course Player

A beautiful personal course player to watch and track your downloaded courses.

## Features

- 📚 **Course Library** - Browse all your courses in a beautiful grid view
- 📊 **Progress Tracking** - Track completion percentage for each course
- 🎥 **Video Player** - Full-featured video player with custom controls
- ✅ **Chapter Completion** - Mark chapters as complete (auto-marks at 90% watched)
- 🔍 **Search** - Quickly find courses by name
- 📱 **Responsive** - Works great on desktop and mobile

## Folder Structure

The app reads courses from `~/course` folder. Structure your courses like this:

```
~/course/
├── Course Name 1/
│   ├── Chapter 01 - Introduction/
│   │   └── video.mp4
│   ├── Chapter 02 - Getting Started/
│   │   └── lesson.mp4
│   └── Chapter 03 - Advanced Topics/
│       └── tutorial.mkv
├── Course Name 2/
│   ├── 01 - Basics/
│   │   └── basics.mp4
│   └── 02 - Advanced/
│       └── advanced.webm
```

### Supported Video Formats
- MP4, MKV, AVI, MOV, WebM, M4V

## Quick Start

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```

2. **Start the application:**
   ```bash
   npm run dev
   ```

3. **Open in browser:**
   ```
   http://localhost:5173
   ```

## Tech Stack

- **Frontend:** React + Vite
- **Backend:** Node.js + Express
- **Icons:** Lucide React
- **Routing:** React Router

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start both frontend and backend |
| `npm run server` | Start only the backend server |
| `npm run client` | Start only the frontend |
| `npm run build` | Build the frontend for production |
| `npm run install:all` | Install all dependencies |

## Ports

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3001`

---

Made with ♥ for learning

