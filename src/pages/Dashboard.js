import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const QUOTES = [
  { text: "The secret of getting ahead is getting started.", src: "— Mark Twain" },
  { text: "It always seems impossible until it's done.", src: "— Nelson Mandela" },
  { text: "Don't watch the clock; do what it does. Keep going.", src: "— Sam Levenson" },
  { text: "Success is the sum of small efforts, repeated day in and day out.", src: "— Robert Collier" },
  { text: "You don't have to be great to start, but you have to start to be great.", src: "— Zig Ziglar" },
  { text: "The only way to do great work is to love what you do.", src: "— Steve Jobs" },
  { text: "Believe you can and you're halfway there.", src: "— Theodore Roosevelt" },
];

const TIER_COLORS = { silver: '#a0aec0', gold: '#f6ad55', platinum: '#b5cfdb', none: '#6c63ff' };

export default function Dashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [pointsHistory, setPointsHistory] = useState([]);
  const [heatmap, setHeatmap] = useState([]);
  const [streakInfo, setStreakInfo] = useState(null);
  const [quote] = useState(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    document.querySelector('#page-title') && (document.querySelector('#page-title').textContent = 'Dashboard');
    Promise.all([
      api.get(`/tasks?date=${today}`),
      api.get('/analytics/points?days=7'),
      api.get('/analytics/heatmap?days=91'),
      api.get('/streaks'),
    ]).then(([t, p, h, s]) => {
      setTasks(t.data);
      setPointsHistory(p.data);
      setHeatmap(h.data);
      setStreakInfo(s.data);
    }).catch(console.error);
  }, [today]);

  const toggleTask = async (id) => {
    try {
      const res = await api.patch(`/tasks/${id}/complete`);
      setTasks(prev => prev.map(t => t._id === id ? res.data.task : t));
    } catch (err) { console.error(err); }
  };

  const done = tasks.filter(t => t.completed).length;
  const total = tasks.length;
  const pct = total > 0 ? Math.round(done / total * 100) : 0;
  const earnedPts = tasks.filter(t => t.completed).reduce((a, t) => a + t.points, 0);
  const tierColor = TIER_COLORS[user?.tier || 'none'];
  const maxBar = pointsHistory.length > 0 ? Math.max(...pointsHistory.map(p => p.points), 1) : 1;
  const days7 = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

  return (
    <div className="dashboard">
      <div className="quote-card">
        <div className="quote-text">"{quote.text}"</div>
        <div className="quote-src">{quote.src}</div>
      </div>

      <div className="stat-grid">
        {[
          { value: user?.streak || 0, label: 'Day Streak 🔥', sub: `Best: ${user?.longestStreak || 0} days`, color: 'var(--accent)', icon: 'M13 2L3 14h9l-1 8 10-12h-9l1-8z' },
          { value: (user?.totalPoints || 0).toLocaleString(), label: 'Total Points', sub: `${earnedPts} pts today`, color: '#48bb78', icon: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z' },
          { value: `${done}/${total}`, label: 'Tasks Today', sub: `${pct}% complete`, color: '#f6ad55', icon: 'M9 11l3 3L22 4 M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11' },
          { value: user?.tier || 'none', label: 'Profile Tier', sub: `${user?.completedRounds || 0} round(s)`, color: tierColor, capitalize: true, icon: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-value" style={{ color: s.color, textTransform: s.capitalize ? 'capitalize' : 'none' }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        <div className="card">
          <div className="card-header">Activity Heatmap <span>Last 91 days</span></div>
          <div className="heatmap-wrap">
            {heatmap.length === 0
              ? Array(91).fill(0).map((_, i) => <div key={i} className="hm-cell hm-0" />)
              : heatmap.map((d, i) => <div key={i} className={`hm-cell hm-${d.value}`} title={`${d.date}: ${d.points} pts`} />)
            }
          </div>
          <div className="heatmap-legend">
            <span>Less</span>
            {[0,1,2,3,4].map(v => <div key={v} className={`hm-cell hm-${v}`} style={{cursor:'default'}} />)}
            <span>More</span>
          </div>
        </div>
        <div className="card">
          <div className="card-header">Today's Tasks <span>{pct}% done</span></div>
          {tasks.length === 0 && <div className="empty-state"><Link to="/tasks">+ Add your first task</Link></div>}
          {tasks.slice(0, 5).map(t => (
            <div key={t._id} className="task-row">
              <div className={`task-check ${t.completed ? 'done' : ''}`} onClick={() => toggleTask(t._id)}>
                {t.completed && <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" width="12" height="12"><polyline points="20 6 9 17 4 12"/></svg>}
              </div>
              <span className={`task-name ${t.completed ? 'done' : ''}`}>{t.name}</span>
              <span className="task-pts">{t.points}pt</span>
            </div>
          ))}
          {tasks.length > 5 && <Link to="/tasks" className="see-all">See all {tasks.length} tasks →</Link>}
        </div>
      </div>

      <div className="dash-grid2">
        <div className="card">
          <div className="card-header">Points This Week <span>Daily</span></div>
          <div className="chart-area">
            {(pointsHistory.length > 0 ? pointsHistory : Array(7).fill({points:0})).map((d, i) => (
              <div key={i} className="bar-col">
                <span className="bar-val">{d.points || 0}</span>
                <div className={`bar ${i === (pointsHistory.length||7)-1 ? 'today' : ''}`} style={{height: `${Math.round((d.points||0)/maxBar*80)+4}px`}} />
                <span className="bar-day">{days7[i % 7]}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="tier-card">
          <div className="tier-label">Profile Tier</div>
          <div className="tier-name" style={{color: tierColor}}>{user?.tier || 'None'} Profile</div>
          <div className="tier-sub">{user?.completedRounds || 0} of 4 rounds complete</div>
          <div className="tier-bar-bg">
            <div className="tier-bar" style={{width:`${((user?.completedRounds||0)/4)*100}%`, background: tierColor}} />
          </div>
          <div className="tier-sub" style={{marginTop:6}}>Day {(user?.streak||0) % 90 || 0} of 90 in current round</div>
          <div className="tier-legend">
            <div><span style={{color:'#a0aec0'}}>🥈 Silver</span><p>1 round</p></div>
            <div><span style={{color:'#f6ad55'}}>🥇 Gold</span><p>2 rounds</p></div>
            <div><span style={{color:'#b5cfdb'}}>💠 Platinum</span><p>4 rounds</p></div>
          </div>
        </div>
      </div>
    </div>
  );
}
