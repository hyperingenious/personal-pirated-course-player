import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import os from 'os';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

// Course folder path - in home directory
const COURSE_FOLDER = path.join(os.homedir(), 'course');
const PROGRESS_FILE = path.join(__dirname, 'progress.json');

app.use(cors());
app.use(express.json());

// Supported video extensions
const VIDEO_EXTENSIONS = ['.mp4', '.mkv', '.avi', '.mov', '.webm', '.m4v'];

// Load or initialize progress data
function loadProgress() {
  try {
    if (fs.existsSync(PROGRESS_FILE)) {
      return JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf8'));
    }
  } catch (error) {
    console.error('Error loading progress:', error);
  }
  return {};
}

// Save progress data
function saveProgress(progress) {
  try {
    fs.writeFileSync(PROGRESS_FILE, JSON.stringify(progress, null, 2));
  } catch (error) {
    console.error('Error saving progress:', error);
  }
}

// Find video file in a directory
function findVideoInDirectory(dirPath) {
  try {
    const files = fs.readdirSync(dirPath);
    for (const file of files) {
      const ext = path.extname(file).toLowerCase();
      if (VIDEO_EXTENSIONS.includes(ext)) {
        return file;
      }
    }
  } catch (error) {
    console.error('Error finding video:', error);
  }
  return null;
}

// Get all courses
app.get('/api/courses', (req, res) => {
  try {
    if (!fs.existsSync(COURSE_FOLDER)) {
      fs.mkdirSync(COURSE_FOLDER, { recursive: true });
      return res.json([]);
    }

    const progress = loadProgress();
    const courses = [];
    const items = fs.readdirSync(COURSE_FOLDER, { withFileTypes: true });

    for (const item of items) {
      if (item.isDirectory()) {
        const coursePath = path.join(COURSE_FOLDER, item.name);
        const chapters = getChapters(coursePath);
        const totalChapters = chapters.length;
        const completedChapters = progress[item.name]
          ? Object.values(progress[item.name]).filter(Boolean).length
          : 0;

        courses.push({
          id: encodeURIComponent(item.name),
          name: item.name,
          totalChapters,
          completedChapters,
          progress: totalChapters > 0 ? Math.round((completedChapters / totalChapters) * 100) : 0
        });
      }
    }

    // Sort courses alphabetically
    courses.sort((a, b) => a.name.localeCompare(b.name));
    res.json(courses);
  } catch (error) {
    console.error('Error getting courses:', error);
    res.status(500).json({ error: 'Failed to get courses' });
  }
});

// Get chapters helper
function getChapters(coursePath) {
  const chapters = [];
  try {
    const items = fs.readdirSync(coursePath, { withFileTypes: true });

    for (const item of items) {
      if (item.isDirectory()) {
        const chapterPath = path.join(coursePath, item.name);
        const videoFile = findVideoInDirectory(chapterPath);

        if (videoFile) {
          chapters.push({
            id: encodeURIComponent(item.name),
            name: item.name,
            videoFile
          });
        }
      }
    }

    // Sort chapters naturally (handling numbers properly)
    chapters.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  } catch (error) {
    console.error('Error getting chapters:', error);
  }
  return chapters;
}

// Get chapters for a course
app.get('/api/courses/:courseId/chapters', (req, res) => {
  try {
    const courseName = decodeURIComponent(req.params.courseId);
    const coursePath = path.join(COURSE_FOLDER, courseName);

    if (!fs.existsSync(coursePath)) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const progress = loadProgress();
    const courseProgress = progress[courseName] || {};
    const chapters = getChapters(coursePath).map(chapter => ({
      ...chapter,
      completed: courseProgress[chapter.name] || false
    }));

    res.json({
      courseName,
      chapters
    });
  } catch (error) {
    console.error('Error getting chapters:', error);
    res.status(500).json({ error: 'Failed to get chapters' });
  }
});

// Stream video file
app.get('/api/video/:courseId/:chapterId', (req, res) => {
  try {
    const courseName = decodeURIComponent(req.params.courseId);
    const chapterName = decodeURIComponent(req.params.chapterId);
    const chapterPath = path.join(COURSE_FOLDER, courseName, chapterName);

    const videoFile = findVideoInDirectory(chapterPath);
    if (!videoFile) {
      return res.status(404).json({ error: 'Video not found' });
    }

    const videoPath = path.join(chapterPath, videoFile);
    const stat = fs.statSync(videoPath);
    const fileSize = stat.size;
    const range = req.headers.range;

    // Determine MIME type
    const ext = path.extname(videoFile).toLowerCase();
    const mimeTypes = {
      '.mp4': 'video/mp4',
      '.mkv': 'video/x-matroska',
      '.avi': 'video/x-msvideo',
      '.mov': 'video/quicktime',
      '.webm': 'video/webm',
      '.m4v': 'video/x-m4v'
    };
    const contentType = mimeTypes[ext] || 'video/mp4';

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunksize = end - start + 1;
      const file = fs.createReadStream(videoPath, { start, end });

      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': contentType
      });

      file.pipe(res);
    } else {
      res.writeHead(200, {
        'Content-Length': fileSize,
        'Content-Type': contentType
      });
      fs.createReadStream(videoPath).pipe(res);
    }
  } catch (error) {
    console.error('Error streaming video:', error);
    res.status(500).json({ error: 'Failed to stream video' });
  }
});

// Update chapter progress
app.post('/api/progress/:courseId/:chapterId', (req, res) => {
  try {
    const courseName = decodeURIComponent(req.params.courseId);
    const chapterName = decodeURIComponent(req.params.chapterId);
    const { completed } = req.body;

    const progress = loadProgress();
    if (!progress[courseName]) {
      progress[courseName] = {};
    }
    progress[courseName][chapterName] = completed;
    saveProgress(progress);

    res.json({ success: true });
  } catch (error) {
    console.error('Error updating progress:', error);
    res.status(500).json({ error: 'Failed to update progress' });
  }
});

// Get course progress
app.get('/api/progress/:courseId', (req, res) => {
  try {
    const courseName = decodeURIComponent(req.params.courseId);
    const progress = loadProgress();
    res.json(progress[courseName] || {});
  } catch (error) {
    console.error('Error getting progress:', error);
    res.status(500).json({ error: 'Failed to get progress' });
  }
});

app.listen(PORT, () => {
  console.log(`🎬 Course Player Server running at http://localhost:${PORT}`);
  console.log(`📁 Course folder: ${COURSE_FOLDER}`);
});

