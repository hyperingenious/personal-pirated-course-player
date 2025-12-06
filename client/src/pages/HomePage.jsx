import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Play, CheckCircle, Folder, Sparkles, TrendingUp } from 'lucide-react';
import './HomePage.css';

function HomePage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await fetch('/api/courses');
      const data = await response.json();
      setCourses(data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = courses.filter(course =>
    course.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalCourses = courses.length;
  const completedCourses = courses.filter(c => c.progress === 100).length;
  const inProgressCourses = courses.filter(c => c.progress > 0 && c.progress < 100).length;

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading your courses...</p>
      </div>
    );
  }

  return (
    <div className="home-page fade-in">
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            <span className="gradient-text">Your Learning</span>
            <br />
            <span>Journey Awaits</span>
          </h1>
          <p className="hero-subtitle">
            Track your progress and master new skills with your personal course library
          </p>
        </div>
        
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon total">
              <Folder size={24} />
            </div>
            <div className="stat-info">
              <span className="stat-value">{totalCourses}</span>
              <span className="stat-label">Total Courses</span>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon progress">
              <TrendingUp size={24} />
            </div>
            <div className="stat-info">
              <span className="stat-value">{inProgressCourses}</span>
              <span className="stat-label">In Progress</span>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon completed">
              <CheckCircle size={24} />
            </div>
            <div className="stat-info">
              <span className="stat-value">{completedCourses}</span>
              <span className="stat-label">Completed</span>
            </div>
          </div>
        </div>
      </div>

      <div className="courses-section">
        <div className="section-header">
          <h2>
            <BookOpen size={24} />
            <span>Your Courses</span>
          </h2>
          
          <div className="search-box">
            <input
              type="text"
              placeholder="Search courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {filteredCourses.length === 0 ? (
          <div className="empty-state">
            <Folder size={64} />
            <h3>No courses found</h3>
            <p>Add course folders to ~/course to get started</p>
          </div>
        ) : (
          <div className="courses-grid">
            {filteredCourses.map((course, index) => (
              <Link
                key={course.id}
                to={`/course/${course.id}`}
                className="course-card"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="course-card-header">
                  <div className="course-icon">
                    {course.progress === 100 ? (
                      <CheckCircle size={28} />
                    ) : (
                      <Play size={28} />
                    )}
                  </div>
                  {course.progress === 100 && (
                    <div className="completed-badge">
                      <Sparkles size={14} />
                      <span>Completed</span>
                    </div>
                  )}
                </div>
                
                <h3 className="course-title">{course.name}</h3>
                
                <div className="course-meta">
                  <span>{course.totalChapters} chapters</span>
                  <span>•</span>
                  <span>{course.completedChapters} completed</span>
                </div>
                
                <div className="progress-container">
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${course.progress}%` }}
                    />
                  </div>
                  <span className="progress-text">{course.progress}%</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default HomePage;

