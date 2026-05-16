import React, { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import './Badges.css';

const BADGE_MILESTONES = [3,7,14,21,31,42,63,90];
const BADGE_EMOJIS = {3:'🌱',7:'🔥',14:'⚡',21:'💎',31:'🏆',42:'🚀',63:'🌟',90:'👑'};
const BADGE_NAMES = {3:'Sprouting',7:'On Fire',14:'Electrified',21:'Diamond',31:'Champion',42:'Rocket',63:'Stellar',90:'Legend'};
const BADGE_DESC = {
  3:'Complete a 3-day streak. Your journey begins!',
  7:'One full week of consistency. You\'re on fire!',
  14:'Two powerful weeks. You\'re electrified!',
  21:'Three weeks strong. Diamond discipline!',
  31:'A full month of dedication. True champion!',
  42:'42 days — the ultimate answer to discipline.',
  63:'63 days of stellar performance. Extraordinary!',
  90:'90 days. One legendary full round complete!'
};
const TIER_INFO = [
  {name:'Silver',color:'#a0aec0',icon:'🥈',rounds:1,desc:'Complete your first 90-day round'},
  {name:'Gold',color:'#f6ad55',icon:'🥇',rounds:2,desc:'Complete two 90-day rounds (180 days total)'},
  {name:'Platinum',color:'#b5cfdb',icon:'💠',rounds:4,desc:'Complete four 90-day rounds (360 days total)'},
];

export default function Badges() {
  const { user } = useAuth();
  const [streakInfo, setStreakInfo] = useState(null);

  useEffect(() => {
    document.querySelector('#page-title') && (document.querySelector('#page-title').textContent = 'Badges & Tiers');
    api.get('/streaks').then(res => setStreakInfo(res.data)).catch(console.error);
  }, []);

  const earnedMilestones = streakInfo?.earnedBadges?.map(b => b.milestone) || [];
  const currentStreak = user?.streak || 0;

  return (
    <div className="badges-page">
      <div className="card" style={{marginBottom:16}}>
        <div className="card-header">Streak Badges <span>{earnedMilestones.length} / {BADGE_MILESTONES.length} earned</span></div>
        <div className="badges-grid">
          {BADGE_MILESTONES.map(m => {
            const earned = earnedMilestones.includes(m);
            const active = currentStreak >= m;
            const earnedAt = streakInfo?.earnedBadges?.find(b => b.milestone === m)?.earnedAt;
            return (
              <div key={m} className={`badge-card ${earned ? 'earned' : active ? 'reachable' : ''}`}>
                <div className="badge-emoji">{earned ? BADGE_EMOJIS[m] : '🔒'}</div>
                <div className="badge-day">{m} Days</div>
                <div className="badge-name">{earned ? BADGE_NAMES[m] : 'Locked'}</div>
                <div className="badge-desc">{BADGE_DESC[m]}</div>
                {earned && earnedAt && (
                  <div className="badge-date">Earned {new Date(earnedAt).toLocaleDateString('en',{month:'short',day:'numeric',year:'numeric'})}</div>
                )}
                {!earned && (
                  <div className="badge-progress">{Math.min(currentStreak, m)} / {m} days</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <div className="card-header">Profile Tiers <span>Based on completed 90-day rounds</span></div>
        <div className="tiers-grid">
          {TIER_INFO.map(t => {
            const achieved = (user?.completedRounds || 0) >= t.rounds;
            return (
              <div key={t.name} className={`tier-card-item ${achieved ? 'achieved' : ''}`}>
                <div className="tier-icon">{t.icon}</div>
                <div className="tier-name-text" style={{color: t.color}}>{t.name}</div>
                <div className="tier-desc">{t.desc}</div>
                <div className={`tier-status ${achieved ? 'achieved' : ''}`}>
                  {achieved ? '✓ Achieved' : `${(user?.completedRounds||0)} / ${t.rounds} rounds`}
                </div>
                {achieved && (
                  <div className="tier-achieved-badge" style={{background:`${t.color}20`,color:t.color}}>Active Tier</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="card" style={{marginTop:16}}>
        <div className="card-header">How it works</div>
        <div className="howit-grid">
          {[
            {icon:'📅',title:'Daily Tasks',desc:'Create fresh tasks each day. Each task has a custom point value you define.'},
            {icon:'🔥',title:'Build Streaks',desc:'Complete at least one task per day. A 1-day grace period protects your streak.'},
            {icon:'🏅',title:'Earn Badges',desc:'Hit streak milestones at 3, 7, 14, 21, 31, 42, 63 and 90 days.'},
            {icon:'👑',title:'Upgrade Tier',desc:'Finish a 90-day round for Silver. Two rounds = Gold. Four rounds = Platinum.'},
          ].map((h,i) => (
            <div key={i} className="howit-card">
              <div className="howit-icon">{h.icon}</div>
              <div className="howit-title">{h.title}</div>
              <div className="howit-desc">{h.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
