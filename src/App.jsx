import { useState, useEffect } from 'react'
import { 
  Plus, 
  Trash2, 
  Edit3, 
  CheckCircle2, 
  Clock, 
  Calendar, 
  User, 
  Search, 
  ArrowUpDown, 
  X,
  TrendingUp,
  AlertCircle
} from 'lucide-react'

// Initial task list pre-populated from task_list.xlsx and setup status
const INITIAL_TASK_LIST = [
  {
    id: 'xlsx-1',
    title: 'halo',
    description: 'Project development and coordination tasks.',
    completion: 50,
    created_date: '2026-01-01',
    start_date: '2026-01-01',
    end_date: '2026-06-01',
    owner: 'Keith'
  },
  {
    id: 'xlsx-2',
    title: 'test',
    description: 'System validation and automated testing suites.',
    completion: 80,
    created_date: '2026-05-01',
    start_date: '2026-05-01',
    end_date: '2026-08-01',
    owner: 'Yuntao'
  },
  {
    id: 'sys-3',
    title: 'Setup Task Tracker Workspace',
    description: 'Scaffold Vite + React application, set up clean UI theme, and integrate task list data.',
    completion: 100,
    created_date: '2026-06-25',
    start_date: '2026-06-25',
    end_date: '2026-06-25',
    owner: 'Antigravity'
  }
];

function App() {
  // State variables
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('task_list');
    return saved ? JSON.parse(saved) : INITIAL_TASK_LIST;
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all'); // all | active | completed
  const [sortBy, setSortBy] = useState('created_date'); // title | completion | created_date
  const [sortOrder, setSortOrder] = useState('desc'); // asc | desc
  
  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    completion: 0,
    owner: '',
    start_date: '',
    end_date: ''
  });

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('task_list', JSON.stringify(tasks));
  }, [tasks]);

  // Set today's date as default when opening add modal
  const openAddModal = () => {
    const today = new Date().toISOString().split('T')[0];
    setFormData({
      title: '',
      description: '',
      completion: 0,
      owner: 'Yuntao',
      start_date: today,
      end_date: today
    });
    setIsAddModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'completion' ? parseInt(value) || 0 : value
    }));
  };

  const handleAddTaskSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    const newTask = {
      id: `task-${Date.now()}`,
      title: formData.title.trim(),
      description: formData.description.trim(),
      completion: Math.min(100, Math.max(0, formData.completion)),
      created_date: new Date().toISOString().split('T')[0],
      start_date: formData.start_date || new Date().toISOString().split('T')[0],
      end_date: formData.end_date || new Date().toISOString().split('T')[0],
      owner: formData.owner.trim() || 'Unassigned'
    };

    setTasks(prev => [newTask, ...prev]);
    setIsAddModalOpen(false);
  };

  const openEditModal = (task) => {
    setTaskToEdit(task);
    setFormData({
      title: task.title,
      description: task.description || '',
      completion: task.completion,
      owner: task.owner || '',
      start_date: task.start_date || '',
      end_date: task.end_date || ''
    });
    setIsEditModalOpen(true);
  };

  const handleEditTaskSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !taskToEdit) return;

    setTasks(prev => prev.map(task => {
      if (task.id === taskToEdit.id) {
        return {
          ...task,
          title: formData.title.trim(),
          description: formData.description.trim(),
          completion: Math.min(100, Math.max(0, formData.completion)),
          owner: formData.owner.trim() || 'Unassigned',
          start_date: formData.start_date,
          end_date: formData.end_date
        };
      }
      return task;
    }));

    setIsEditModalOpen(false);
    setTaskToEdit(null);
  };

  const handleDeleteTask = (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      setTasks(prev => prev.filter(task => task.id !== id));
    }
  };

  const updateCompletionInline = (id, newCompletion) => {
    setTasks(prev => prev.map(task => {
      if (task.id === id) {
        return { ...task, completion: parseInt(newCompletion) };
      }
      return task;
    }));
  };

  // Stats derivation
  const totalTasksCount = tasks.length;
  const completedTasksCount = tasks.filter(t => t.completion === 100).length;
  const activeTasksCount = totalTasksCount - completedTasksCount;
  const overallProgress = totalTasksCount > 0 
    ? Math.round(tasks.reduce((sum, t) => sum + t.completion, 0) / totalTasksCount)
    : 0;

  // Filter and Sort Processing
  const filteredTasks = tasks.filter(task => {
    // Search query matching
    const query = searchQuery.toLowerCase();
    const matchesSearch = 
      task.title.toLowerCase().includes(query) || 
      (task.description && task.description.toLowerCase().includes(query)) ||
      (task.owner && task.owner.toLowerCase().includes(query));

    // Filter matching
    if (filter === 'completed') {
      return matchesSearch && task.completion === 100;
    } else if (filter === 'active') {
      return matchesSearch && task.completion < 100;
    }
    return matchesSearch;
  });

  // Sort
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    let comparison = 0;
    if (sortBy === 'title') {
      comparison = a.title.localeCompare(b.title);
    } else if (sortBy === 'completion') {
      comparison = a.completion - b.completion;
    } else if (sortBy === 'created_date') {
      comparison = new Date(a.created_date || 0) - new Date(b.created_date || 0);
    }

    return sortOrder === 'asc' ? comparison : -comparison;
  });

  const toggleSortOrder = () => {
    setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
  };

  // Reset to default spreadsheet data
  const handleResetData = () => {
    if (window.confirm('Reset all tasks to the original list? Any manually added tasks will be lost.')) {
      setTasks(INITIAL_TASK_LIST);
      localStorage.setItem('task_list', JSON.stringify(INITIAL_TASK_LIST));
    }
  };

  return (
    <div className="app-container">
      {/* Header section */}
      <header style={{ marginBottom: '2.5rem', textAlign: 'left' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2.5rem', marginBottom: '0.25rem', background: 'linear-gradient(to right, #a78bfa, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              AetherTask Tracker
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
              Dynamic task management & progress visualization workspace.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="btn btn-secondary" onClick={handleResetData} title="Reset to initial XLSX/default data">
              Reset Data
            </button>
            <button className="btn btn-primary" onClick={openAddModal}>
              <Plus size={18} />
              Add Task
            </button>
          </div>
        </div>
      </header>

      {/* Stats Cards Section */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1.25rem 1.5rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: '0.75rem', background: 'rgba(139, 92, 246, 0.1)', color: 'var(--primary)' }}>
            <TrendingUp size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Overall Progress</div>
            <div style={{ fontSize: '1.75rem', fontWeight: '700' }}>{overallProgress}%</div>
          </div>
        </div>

        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1.25rem 1.5rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: '0.75rem', background: 'rgba(255, 255, 255, 0.05)', color: 'var(--text-primary)' }}>
            <Clock size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Total Tasks</div>
            <div style={{ fontSize: '1.75rem', fontWeight: '700' }}>{totalTasksCount}</div>
          </div>
        </div>

        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1.25rem 1.5rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: '0.75rem', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
            <CheckCircle2 size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Completed</div>
            <div style={{ fontSize: '1.75rem', fontWeight: '700' }}>{completedTasksCount}</div>
          </div>
        </div>

        <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1.25rem 1.5rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: '0.75rem', background: 'rgba(6, 182, 212, 0.1)', color: 'var(--info)' }}>
            <AlertCircle size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Active</div>
            <div style={{ fontSize: '1.75rem', fontWeight: '700' }}>{activeTasksCount}</div>
          </div>
        </div>
      </section>

      {/* Control panel (Filters, Sort, Search) */}
      <section className="glass-panel" style={{ padding: '1.25rem', marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
          
          {/* Search bar */}
          <div style={{ position: 'relative', flex: '1 1 300px', maxWidth: '400px' }}>
            <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search by title, owner, description..." 
              className="form-input" 
              style={{ paddingLeft: '2.75rem' }} 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Filters pills */}
          <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(0, 0, 0, 0.2)', padding: '0.25rem', borderRadius: '0.875rem', border: '1px solid var(--border-color)' }}>
            <button 
              className="btn" 
              style={{ 
                padding: '0.5rem 1rem', 
                fontSize: '0.875rem',
                borderRadius: '0.625rem',
                background: filter === 'all' ? 'var(--primary-gradient)' : 'transparent',
                color: '#fff',
                boxShadow: filter === 'all' ? 'var(--shadow-sm)' : 'none'
              }}
              onClick={() => setFilter('all')}
            >
              All
            </button>
            <button 
              className="btn" 
              style={{ 
                padding: '0.5rem 1rem', 
                fontSize: '0.875rem',
                borderRadius: '0.625rem',
                background: filter === 'active' ? 'var(--primary-gradient)' : 'transparent',
                color: '#fff',
                boxShadow: filter === 'active' ? 'var(--shadow-sm)' : 'none'
              }}
              onClick={() => setFilter('active')}
            >
              Active
            </button>
            <button 
              className="btn" 
              style={{ 
                padding: '0.5rem 1rem', 
                fontSize: '0.875rem',
                borderRadius: '0.625rem',
                background: filter === 'completed' ? 'var(--primary-gradient)' : 'transparent',
                color: '#fff',
                boxShadow: filter === 'completed' ? 'var(--shadow-sm)' : 'none'
              }}
              onClick={() => setFilter('completed')}
            >
              Completed
            </button>
          </div>

          {/* Sorting */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Sort by:</span>
              <select 
                className="form-select" 
                style={{ width: '140px', padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="created_date">Created Date</option>
                <option value="completion">Completion %</option>
                <option value="title">Title</option>
              </select>
            </div>
            <button 
              className="btn btn-secondary" 
              style={{ padding: '0.5rem', width: '38px', height: '38px' }} 
              onClick={toggleSortOrder}
              title={`Sort order: ${sortOrder === 'asc' ? 'Ascending' : 'Descending'}`}
            >
              <ArrowUpDown size={16} />
            </button>
          </div>

        </div>
      </section>

      {/* Task list container */}
      <main>
        {sortedTasks.length === 0 ? (
          <div className="glass-panel" style={{ padding: '3.5rem 2rem', textAlign: 'center', borderStyle: 'dashed' }}>
            <div style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
              <Clock size={48} style={{ strokeWidth: 1.5, opacity: 0.7 }} />
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>No tasks found</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.925rem' }}>
              Try adjusting your filter, search, or add a new task to get started.
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
            {sortedTasks.map(task => {
              const isCompleted = task.completion === 100;
              return (
                <div 
                  key={task.id} 
                  className={`task-card fade-in ${isCompleted ? 'completed' : ''}`}
                >
                  {/* Task Header */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.5rem' }}>
                      <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', wordBreak: 'break-word' }}>
                        {task.title}
                      </h3>
                      {isCompleted ? (
                        <span className="badge badge-success">Completed</span>
                      ) : (
                        <span className="badge badge-primary">{task.completion}%</span>
                      )}
                    </div>
                    
                    {/* Description */}
                    {task.description && (
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem', wordBreak: 'break-word', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {task.description}
                      </p>
                    )}
                  </div>

                  {/* Task details & progress slider */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: 'auto' }}>
                    
                    {/* Progression Control */}
                    <div className="progress-container">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        <span>Progress</span>
                        <span style={{ fontWeight: '600' }}>{task.completion}%</span>
                      </div>
                      
                      {/* Range slider */}
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={task.completion}
                        onChange={(e) => updateCompletionInline(task.id, e.target.value)}
                        className="slider-input"
                        style={{
                          background: isCompleted 
                            ? 'linear-gradient(to right, var(--success) 0%, var(--success) 100%)'
                            : `linear-gradient(to right, var(--primary) 0%, var(--primary) ${task.completion}%, rgba(255,255,255,0.1) ${task.completion}%, rgba(255,255,255,0.1) 100%)`
                        }}
                      />
                    </div>

                    {/* Metadata Footer */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                      {task.owner && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <User size={13} />
                          <span>{task.owner}</span>
                        </div>
                      )}
                      {task.start_date && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }} title="Start Date">
                          <Calendar size={13} />
                          <span>{task.start_date}</span>
                        </div>
                      )}
                      {task.end_date && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }} title="End Date">
                          <Clock size={13} />
                          <span>{task.end_date}</span>
                        </div>
                      )}
                    </div>

                    {/* Card Actions */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.25rem' }}>
                      <button 
                        className="btn btn-secondary" 
                        style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem', gap: '0.35rem' }}
                        onClick={() => openEditModal(task)}
                      >
                        <Edit3 size={13} />
                        Edit
                      </button>
                      <button 
                        className="btn btn-secondary" 
                        style={{ 
                          padding: '0.4rem 0.75rem', 
                          fontSize: '0.8rem', 
                          gap: '0.35rem',
                          color: 'var(--danger)',
                          borderColor: 'rgba(239, 68, 68, 0.2)'
                        }}
                        onClick={() => handleDeleteTask(task.id)}
                      >
                        <Trash2 size={13} />
                        Delete
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Footer Info */}
      <footer style={{ marginTop: '5rem', padding: '1.5rem 0', borderTop: '1px solid var(--border-color)', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
        <p>AetherTask Workspace &copy; 2026. Custom built for task coordination.</p>
        <p style={{ marginTop: '0.25rem', fontSize: '0.75rem' }}>Initial dataset imported from task_list data source.</p>
      </footer>

      {/* Add Task Modal */}
      {isAddModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.35rem' }}>Add New Task</h2>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleAddTaskSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label className="form-label">Task Title *</label>
                <input 
                  type="text" 
                  name="title"
                  className="form-input" 
                  required 
                  placeholder="e.g. Code Review"
                  value={formData.title}
                  onChange={handleInputChange}
                />
              </div>

              <div>
                <label className="form-label">Description (Optional)</label>
                <textarea 
                  name="description"
                  className="form-input form-textarea" 
                  placeholder="Provide task specifics..."
                  value={formData.description}
                  onChange={handleInputChange}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="form-label">Owner</label>
                  <input 
                    type="text" 
                    name="owner"
                    className="form-input" 
                    placeholder="Owner name"
                    value={formData.owner}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <label className="form-label">Initial Progress %</label>
                  <input 
                    type="number" 
                    name="completion"
                    min="0" 
                    max="100" 
                    className="form-input" 
                    value={formData.completion}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="form-label">Start Date</label>
                  <input 
                    type="date" 
                    name="start_date"
                    className="form-input" 
                    value={formData.start_date}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <label className="form-label">End Date</label>
                  <input 
                    type="date" 
                    name="end_date"
                    className="form-input" 
                    value={formData.end_date}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsAddModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Task Modal */}
      {isEditModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.35rem' }}>Edit Task</h2>
              <button 
                onClick={() => { setIsEditModalOpen(false); setTaskToEdit(null); }}
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleEditTaskSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label className="form-label">Task Title *</label>
                <input 
                  type="text" 
                  name="title"
                  className="form-input" 
                  required 
                  value={formData.title}
                  onChange={handleInputChange}
                />
              </div>

              <div>
                <label className="form-label">Description (Optional)</label>
                <textarea 
                  name="description"
                  className="form-input form-textarea" 
                  value={formData.description}
                  onChange={handleInputChange}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="form-label">Owner</label>
                  <input 
                    type="text" 
                    name="owner"
                    className="form-input" 
                    value={formData.owner}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <label className="form-label">Progress %</label>
                  <input 
                    type="number" 
                    name="completion"
                    min="0" 
                    max="100" 
                    className="form-input" 
                    value={formData.completion}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="form-label">Start Date</label>
                  <input 
                    type="date" 
                    name="start_date"
                    className="form-input" 
                    value={formData.start_date}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <label className="form-label">End Date</label>
                  <input 
                    type="date" 
                    name="end_date"
                    className="form-input" 
                    value={formData.end_date}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => { setIsEditModalOpen(false); setTaskToEdit(null); }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
