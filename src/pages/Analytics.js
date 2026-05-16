import React, { useEffect, useState } from 'react';
import api from '../api';
import './Analytics.css';

export default function Analytics() {
  const [summary, setSummary] = useState(null);
  const [points, setPoints] = useState([]);
  const [heatmap, setHeatmap] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.querySelector('#page-title') && (document.querySelector('#page-title').textContent = 'Analytics');
    Promise.all([
      api.get('/analytics/summary'),
      api.get('/analytics/points?days=14'),
      api.get('/analytics/heatmap?days=91'),
    ]).then(([s, p, h]) => {
      setSummary(s.data);
      setPoints(p.data);
      setHeatmap(h.data);
    }).catch(console.error)
    .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{textAlign:'center',padding:'60px',color:'var(--muted)'}}>Loading analytics...</div>;

  const maxPts = points.length > 0 ? Math.max(...points.map(p => p.points), 1) : 1;

  return (
    <div className="analytics-page">
      <div className="analytics-stat-grid">
        {[
          { label: 'Total Points', value: (summary?.totalPoints || 0).toLocaleString(), color: 'var(--accent)' },
          { label: 'Avg Daily Points', value: summary?.avgDailyPoints || 0, color: '#48bb78' },
          { label: 'Best Day', value: summary?.bestDayPoints || 0, color: '#f6ad55' },
          { label: 'Days Logged', value: summary?.totalDaysLogged || 0, color: '#4fd1c5' },
        ].map((s, i) => (
          <div key={i} className="a-stat-card">
            <div className="a-stat-value" style={{color:s.color}}>{s.value}</div>
            <div className="a-stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{marginBottom:16}}>
        <div className="card-header">Daily Points — Last 14 Days <span>History</span></div>
        <div className="points-chart">
          {(points.length > 0 ? points : Array(14).fill({points:0,date:''})).map((d, i) => (
            <div key={i} className="pts-col">
              <span className="pts-val">{d.points || 0}</span>
              <div className={`pts-bar ${i === (points.length||14)-1 ? 'today' : ''}`} style={{height:`${Math.round((d.points||0)/maxPts*110)+4}px`}} title={`${d.date}: ${d.points} pts`} />
              <span className="pts-day">{d.date ? new Date(d.date).toLocaleDateString('en',{month:'short',day:'numeric'}) : ''}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="analytics-grid2">
        <div className="card">
          <div className="card-header">Streak Stats</div>
          <div className="streak-stats">
            <div className="streak-big">
              <div className="streak-num" style={{color:'var(--accent)'}}>{summary?.streak || 0}</div>
              <div className="streak-lbl">Current streak</div>
            </div>
            <div className="streak-divider"/>
            <div className="streak-big">
              <div className="streak-num" style={{color:'#f6ad55'}}>{summary?.longestStreak || 0}</div>
              <div className="streak-lbl">Longest streak</div>
            </div>
          </div>
          <div className="grace-note">Grace period: 1 missed day allowed before streak resets.</div>
        </div>

        <div className="card">
          <div className="card-header">Round Progress</div>
          {[1,2,3,4].map(r => (
            <div key={r} className="round-row">
              <div className={`round-circle ${(summary?.completedRounds||0) >= r ? 'done' : ''}`}>
                {(summary?.completedRounds||0) >= r ? '✓' : r}
              </div>
              <div className="round-info">
                <div className="round-name">{r===1?'Silver':r===2?'Gold':r===3?'Gold+':'Platinum'} — Round {r}</div>
                <div className="round-sub">{(summary?.completedRounds||0) >= r ? 'Completed ✓' : '90 consecutive days required'}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{marginTop:16}}>
        <div className="card-header">Activity Heatmap <span>Last 91 days</span></div>
        <div className="heatmap-wrap">
          {(heatmap.length > 0 ? heatmap : Array(91).fill({value:0})).map((d, i) => (
            <div key={i} className={`hm-cell hm-${d.value||0}`} title={d.date ? `${d.date}: ${d.points} pts` : ''} />
          ))}
        </div>
        <div className="heatmap-legend">
          <span>Less</span>
          {[0,1,2,3,4].map(v => <div key={v} className={`hm-cell hm-${v}`} style={{cursor:'default'}} />)}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
