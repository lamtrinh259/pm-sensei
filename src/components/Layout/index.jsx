import React from 'react';
import { useUserProgress } from '../../context/UserProgressContext';
import { Card, Badge, ProgressBar } from '../UI';
import { Link, useLocation } from 'react-router-dom';

export default function Layout({ children }) {
   const { state, level } = useUserProgress();
   const location = useLocation();

   // Calculate progress to next level
   const nextLevelParams = {
      minPoints: level.minPoints,
      maxPoints: level.maxPoints === Infinity ? state.points : level.maxPoints
   };

   const progressPercent = level.maxPoints === Infinity
      ? 100
      : ((state.points - level.minPoints) / (level.maxPoints - level.minPoints)) * 100;

   return (
      <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
         {/* Header */}
         <header style={{ background: 'white', borderBottom: '1px solid var(--color-border)', padding: 'var(--spacing-md) 0', position: 'sticky', top: 0, zIndex: 100 }}>
            <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>

               <Link to="/" style={{ textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '1.5rem' }}>🥋</span>
                  <h1 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--color-primary)' }}>PM Sensei</h1>
               </Link>

               <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
                  <div style={{ textAlign: 'right' }}>
                     <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{level.name}</div>
                     <div style={{ fontWeight: 'bold' }}>{state.points} PTS</div>
                  </div>

                  <div style={{ width: '100px' }}>
                     <ProgressBar progress={progressPercent} />
                  </div>

                  <div style={{ display: 'flex', gap: '4px' }}>
                     {state.earnedBadges.length > 0 && <span title="Badges Earned">🏆 {state.earnedBadges.length}</span>}
                  </div>
               </div>
            </div>
         </header>

         {/* Main Content */}
         <main className="container" style={{ paddingTop: 'var(--spacing-xl)', paddingBottom: 'var(--spacing-xl)' }}>
            {children}
         </main>
      </div>
   );
}
