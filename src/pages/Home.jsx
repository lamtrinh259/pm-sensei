import React from 'react';
import { Link } from 'react-router-dom';
import { MODULES } from '../data/modules';
import { useUserProgress } from '../context/UserProgressContext';
import { Card, ProgressBar, Badge } from '../components/UI';

export default function Home() {
   const { state } = useUserProgress();

   return (
      <div>
         <div style={{ marginBottom: 'var(--spacing-xl)', textAlign: 'center' }}>
            <h2 style={{ fontSize: '2rem', marginBottom: 'var(--spacing-sm)' }}>Welcome back, Future PM!</h2>
            <p style={{ color: 'var(--color-text-secondary)' }}>Master the 5 pillars of Product Management.</p>
         </div>

         <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--spacing-md)' }}>
            {MODULES.map((module, index) => {
               const isCompleted = state.completedModules.includes(module.id);
               // Unlock all modules
               const isLocked = false;

               // Calculate module progress
               const moduleLessonIds = module.lessons.filter(l => l.type === 'lesson').map(l => l.id);
               const completedCount = moduleLessonIds.filter(id => state.completedLessons.includes(id)).length;
               const totalCount = moduleLessonIds.length;
               const progress = (completedCount / totalCount) * 100;

               return (
                  <Link
                     to={isLocked ? '#' : `/module/${module.id}`}
                     key={module.id}
                     className="slide-up"
                     style={{ textDecoration: 'none', color: 'inherit', pointerEvents: isLocked ? 'none' : 'auto', opacity: 0, animationFillMode: 'forwards' }}
                  >
                     <Card className="card" style={{ height: '100%', opacity: isLocked ? 0.6 : 1, position: 'relative' }}>
                        <div style={{ fontSize: '3rem', marginBottom: 'var(--spacing-md)' }}>{module.icon}</div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--spacing-sm)' }}>
                           <h3 style={{ margin: 0 }}>{module.title}</h3>
                           {isCompleted && <Badge color="var(--color-success)">Done</Badge>}
                           {isLocked && <span style={{ fontSize: '1.2rem' }}>🔒</span>}
                        </div>

                        <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-md)', minHeight: '48px' }}>
                           {module.description}
                        </p>

                        <div style={{ marginTop: 'auto' }}>
                           <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px', color: 'var(--color-text-secondary)' }}>
                              <span>Progress</span>
                              <span>{Math.round(progress)}%</span>
                           </div>
                           <ProgressBar progress={progress} />
                        </div>
                     </Card>
                  </Link>
               );
            })}
         </div>
      </div>
   );
}
