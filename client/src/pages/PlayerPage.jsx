import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle, 
  Circle, 
  List, 
  X, 
  Volume2, 
  VolumeX,
  Maximize,
  Play,
  Pause,
  SkipBack,
  SkipForward
} from 'lucide-react';
import './PlayerPage.css';

function PlayerPage() {
  const { courseId, chapterId } = useParams();
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const [courseData, setCourseData] = useState(null);
  const [currentChapter, setCurrentChapter] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    fetchCourseData();
  }, [courseId]);

  useEffect(() => {
    if (courseData) {
      const index = courseData.chapters.findIndex(c => c.id === chapterId);
      if (index !== -1) {
        setCurrentIndex(index);
        setCurrentChapter(courseData.chapters[index]);
        setIsCompleted(courseData.chapters[index].completed);
      }
    }
  }, [courseData, chapterId]);

  const fetchCourseData = async () => {
    try {
      const response = await fetch(`/api/courses/${courseId}/chapters`);
      const data = await response.json();
      setCourseData(data);
    } catch (error) {
      console.error('Error fetching course data:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleCompletion = async () => {
    const newStatus = !isCompleted;
    setIsCompleted(newStatus);
    
    try {
      await fetch(`/api/progress/${courseId}/${chapterId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: newStatus })
      });
      
      // Update local state
      if (courseData) {
        const updatedChapters = courseData.chapters.map(c => 
          c.id === chapterId ? { ...c, completed: newStatus } : c
        );
        setCourseData({ ...courseData, chapters: updatedChapters });
      }
    } catch (error) {
      console.error('Error updating progress:', error);
    }
  };

  const navigateChapter = (direction) => {
    const newIndex = currentIndex + direction;
    if (newIndex >= 0 && newIndex < courseData.chapters.length) {
      const newChapter = courseData.chapters[newIndex];
      navigate(`/course/${courseId}/chapter/${newChapter.id}`);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const currentProgress = (videoRef.current.currentTime / videoRef.current.duration) * 100;
      setProgress(currentProgress);
      
      // Auto-mark as complete when 90% watched
      if (currentProgress >= 90 && !isCompleted) {
        toggleCompletion();
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleFullscreen = () => {
    if (videoRef.current) {
      if (videoRef.current.requestFullscreen) {
        videoRef.current.requestFullscreen();
      }
    }
  };

  const handleSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    if (videoRef.current) {
      videoRef.current.currentTime = percent * videoRef.current.duration;
    }
  };

  const skip = (seconds) => {
    if (videoRef.current) {
      videoRef.current.currentTime += seconds;
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading video...</p>
      </div>
    );
  }

  if (!courseData || !currentChapter) {
    return (
      <div className="error-container">
        <h2>Video not found</h2>
        <Link to={`/course/${courseId}`} className="back-link">Back to course</Link>
      </div>
    );
  }

  const hasPrevious = currentIndex > 0;
  const hasNext = currentIndex < courseData.chapters.length - 1;

  return (
    <div className="player-page">
      <div className={`player-main ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="player-header">
          <Link to={`/course/${courseId}`} className="back-btn">
            <ChevronLeft size={20} />
            <span>Back to Course</span>
          </Link>
          
          <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <List size={20} />
            <span>Chapters</span>
          </button>
        </div>

        <div className="video-container">
          <video
            ref={videoRef}
            src={`/api/video/${courseId}/${chapterId}`}
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onClick={handlePlayPause}
          />
          
          <div className="video-controls">
            <div className="progress-bar-container" onClick={handleSeek}>
              <div className="progress-track">
                <div className="progress-filled" style={{ width: `${progress}%` }} />
              </div>
            </div>
            
            <div className="controls-row">
              <div className="controls-left">
                <button onClick={() => skip(-10)} title="Rewind 10s">
                  <SkipBack size={20} />
                </button>
                <button onClick={handlePlayPause} className="play-btn">
                  {isPlaying ? <Pause size={24} /> : <Play size={24} />}
                </button>
                <button onClick={() => skip(10)} title="Forward 10s">
                  <SkipForward size={20} />
                </button>
                <span className="time-display">
                  {formatTime(videoRef.current?.currentTime || 0)} / {formatTime(duration)}
                </span>
              </div>
              
              <div className="controls-right">
                <button onClick={handleMute}>
                  {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                </button>
                <button onClick={handleFullscreen}>
                  <Maximize size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="video-info">
          <div className="chapter-header">
            <div className="chapter-badge">Chapter {currentIndex + 1}</div>
            <h1>{currentChapter.name}</h1>
          </div>
          
          <div className="video-actions">
            <button 
              className={`completion-btn ${isCompleted ? 'completed' : ''}`}
              onClick={toggleCompletion}
            >
              {isCompleted ? (
                <>
                  <CheckCircle size={20} />
                  <span>Completed</span>
                </>
              ) : (
                <>
                  <Circle size={20} />
                  <span>Mark Complete</span>
                </>
              )}
            </button>
            
            <div className="nav-buttons">
              <button 
                className="nav-btn" 
                onClick={() => navigateChapter(-1)}
                disabled={!hasPrevious}
              >
                <ChevronLeft size={20} />
                <span>Previous</span>
              </button>
              <button 
                className="nav-btn" 
                onClick={() => navigateChapter(1)}
                disabled={!hasNext}
              >
                <span>Next</span>
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className={`chapters-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h3>Chapters</h3>
          <button className="close-btn" onClick={() => setSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>
        
        <div className="sidebar-chapters">
          {courseData.chapters.map((chapter, index) => (
            <Link
              key={chapter.id}
              to={`/course/${courseId}/chapter/${chapter.id}`}
              className={`sidebar-chapter ${chapter.id === chapterId ? 'active' : ''} ${chapter.completed ? 'completed' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="chapter-num">{String(index + 1).padStart(2, '0')}</span>
              <span className="chapter-name">{chapter.name}</span>
              {chapter.completed && <CheckCircle size={16} className="check-icon" />}
            </Link>
          ))}
        </div>
      </div>
      
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}
    </div>
  );
}

export default PlayerPage;

