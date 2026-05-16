import React, { useEffect, useState } from 'react';
import api from '../api';
import './Tasks.css';

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newTask, setNewTask] = useState({ name: '', points: 10 });
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState('');
  const [loading, setLoading] = useState(true);
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    document.querySelector('#page-title') && (document.querySelector('#page-title').textContent = "Today's Tasks");
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await api.get(`/tasks?date=${today}`);
      setTasks(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const toggleTask = async (id) => {
    try {
      const res = await api.patch(`/tasks/${id}/complete`);
      setTasks(prev => prev.map(t => t._id === id ? res.data.task : t));
    } catch (err) { console.error(err); }
  };

  const deleteTask = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      setTasks(prev => prev.filter(t => t._id !== id));
    } catch (err) { console.error(err); }
  };

  const saveTask = async () => {
    if (!newTask.name.trim()) return;
    try {
      const res = await api.post('/tasks', { name: newTask.name, points: parseInt(newTask.points) || 10, date: today });
      setTasks(prev => [...prev, res.data]);
      setShowModal(false);
      setNewTask({ name: '', points: 10 });
      setAiSuggestion('');
    } catch (err) { console.error(err); }
  };

  const suggestPoints = async () => {
    if (!newTask.name.trim()) { alert('Enter a task name first.'); return; }
    setAiLoading(true);
    setAiSuggestion('');
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 150,
          messages: [{ role: 'user', content: `For a personal growth tracking app, suggest an appropriate point value (1-100) for this daily task: "${newTask.name}". Consider effort, time commitment, and impact on personal growth. Reply in this EXACT format: "Points: X — [one sentence reason]"` }]
        })
      });
      const data = await res.json();
      const text = data.content?.[0]?.text || '';
      setAiSuggestion(text);
      const match = text.match(/Points:\s*(\d+)/i);
      if (match) setNewTask(p => ({ ...p, points: parseInt(match[1]) }));
    } catch { setAiSuggestion('Could not get suggestion. Set points manually.'); }
    finally { setAiLoading(false); }
  };

  const done = tasks.filter(t => t.completed).length;
  const total = tasks.length;
  const earnedPts = tasks.filter(t => t.completed).reduce((a, t) => a + t.points, 0);
  const possiblePts = tasks.reduce((a, t) => a + t.points, 0);
  const pct = possiblePts > 0 ? Math.round(earnedPts / possiblePts * 100) : 0;

  return (
    <div className="tasks-page">
      <div className="tasks-header-card">
        <div className="tasks-summary">
          <div>
            <div className="pts-earned">{earnedPts} <span className="pts-possible">/ {possiblePts} pts</span></div>
            <div className="tasks-done-label">{done} of {total} tasks completed</div>
          </div>
          <div className="tasks-progress-right">
            <div className="pct-label">{pct}% of daily points</div>
            <div className="progress-bar-bg"><div className="progress-bar-fill" style={{width:`${pct}%`}} /></div>
          </div>
        </div>
      </div>

      <div className="card tasks-card">
        <div className="card-header">
          Today's Task List
          <div style={{display:'flex',alignItems:'center',gap:10}}>
            <span>{total} tasks</span>
            <button className="btn btn-primary" onClick={() => { setShowModal(true); setNewTask({name:'',points:10}); setAiSuggestion(''); }}>+ Add Task</button>
          </div>
        </div>
        {loading && <div className="loading-msg">Loading tasks...</div>}
        {!loading && tasks.length === 0 && <div className="empty-msg">No tasks today. Click "+ Add Task" to get started!</div>}
        {tasks.map(t => (
          <div key={t._id} className="task-item-full">
            <div className={`task-check ${t.completed ? 'done' : ''}`} onClick={() => toggleTask(t._id)}>
              {t.completed && <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" width="12" height="12"><polyline points="20 6 9 17 4 12"/></svg>}
            </div>
            <div className="task-info">
              <span className={`task-name-full ${t.completed ? 'done' : ''}`}>{t.name}</span>
            </div>
            <span className="task-pts-badge">{t.points} pts</span>
            <button className="task-del-btn" onClick={() => deleteTask(t._id)} title="Delete">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
              </svg>
            </button>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target.classList.contains('modal-overlay') && setShowModal(false)}>
          <div className="modal">
            <h3>Add New Task</h3>
            <div className="form-group">
              <label>Task Name</label>
              <input type="text" value={newTask.name} onChange={e => setNewTask(p=>({...p,name:e.target.value}))} placeholder="e.g. Morning meditation (20 min)" autoFocus />
            </div>
            <div className="form-group">
              <label>Points (1 – 100)</label>
              <input type="number" min="1" max="500" value={newTask.points} onChange={e => setNewTask(p=>({...p,points:e.target.value}))} />
            </div>
            {aiSuggestion && <div className="ai-result"><strong>AI:</strong> {aiSuggestion}</div>}
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={suggestPoints} disabled={aiLoading}>{aiLoading ? 'Thinking...' : '✨ Suggest Points'}</button>
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveTask}>Add Task</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
