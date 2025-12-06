import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Play, CheckCircle, Circle, Clock, ChevronRight, Layers } from 'lucide-react';
import './CoursePage.css';

function CoursePage() {
  const { courseId } = useParams();
  const [courseData, setCourseData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourseData();
  }, [courseId]);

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

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading chapters...</p>
      </div>
    );
  }

  if (!courseData) {
    return (
      <div className="error-container">
        <h2>Course not found</h2>
        <Link to="/" className="back-link">Back to courses</Link>
      </div>
    );
  }

  const completedCount = courseData.chapters.filter(c => c.completed).length;
  const totalCount = courseData.chapters.length;
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="course-page fade-in">
      <div className="course-header">
        <div className="course-header-content">
          <div className="breadcrumb">
            <Link to="/">Courses</Link>
            <ChevronRight size={16} />
            <span>{courseData.courseName}</span>
          </div>
          
          <h1 className="course-name">{courseData.courseName}</h1>
          
          <div className="course-stats">
            <div className="stat">
              <Layers size={18} />
              <span>{totalCount} Chapters</span>
            </div>
            <div className="stat">
              <CheckCircle size={18} />
              <span>{completedCount} Completed</span>
            </div>
            <div className="stat">
              <Clock size={18} />
              <span>{totalCount - completedCount} Remaining</span>
            </div>
          </div>
        </div>
        
        <div className="course-progress-ring">
          <svg viewBox="0 0 100 100">
            <circle
              className="progress-bg"
              cx="50"
              cy="50"
              r="45"
              strokeWidth="8"
              fill="none"
            />
            <circle
              className="progress-value"
              cx="50"
              cy="50"
              r="45"
              strokeWidth="8"
              fill="none"
              strokeDasharray={`${progress * 2.83} 283`}
              transform="rotate(-90 50 50)"
            />
          </svg>
          <span className="progress-percent">{progress}%</span>
        </div>
      </div>

      <div className="chapters-section">
        <h2>
          <Play size={20} />
          <span>Chapters</span>
        </h2>
        
        <div className="chapters-list">
          {courseData.chapters.map((chapter, index) => (
            <Link
              key={chapter.id}
              to={`/course/${courseId}/chapter/${chapter.id}`}
              className={`chapter-item ${chapter.completed ? 'completed' : ''}`}
              style={{ animationDelay: `${index * 0.03}s` }}
            >
              <div className="chapter-number">{String(index + 1).padStart(2, '0')}</div>
              
              <div className="chapter-content">
                <h3 className="chapter-title">{chapter.name}</h3>
                <span className="chapter-video">{chapter.videoFile}</span>
              </div>
              
              <div className="chapter-status">
                {chapter.completed ? (
                  <div className="status-completed">
                    <CheckCircle size={24} />
                  </div>
                ) : (
                  <div className="status-pending">
                    <Circle size={24} />
                  </div>
                )}
              </div>
              
              <div className="chapter-play">
                <Play size={20} />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export default CoursePage;

