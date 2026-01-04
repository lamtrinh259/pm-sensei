import React from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { MODULES } from '../data/modules';
import { useUserProgress } from '../context/UserProgressContext';
import { Card, Badge, Button } from '../components/UI';

export default function ModuleView() {
   const { moduleId } = useParams();
   const { state } = useUserProgress();

   const module = MODULES.find(m => m.id === parseInt(moduleId));

   if (!module) return <Navigate to="/" replace />;

   const isModuleComplete = state.completedModules.includes(module.id);

   return (
      <div>
         <div style={{ marginBottom: 'var(--spacing-lg)' }}>
            <Link to="/" style={{ color: 'var(--color-primary)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px', marginBottom: 'var(--spacing-md)' }}>
               ← Back to Modules
            </Link>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
               <span style={{ fontSize: '3rem' }}>{module.icon}</span>
               <div>
                  <h2 style={{ fontSize: '2rem', margin: 0 }}>{module.title}</h2>
                  <p style={{ color: 'var(--color-text-secondary)', margin: 0 }}>{module.description}</p>
               </div>
               {isModuleComplete && <Badge color="var(--color-success)">Completed Module</Badge>}
            </div>
         </div>

         <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
            {module.lessons.map((lesson, index) => {
               let isCompleted = false;
               let isLocked = false; // Unlock all lessons
               let score = null;

               if (lesson.type === 'lesson') {
                  isCompleted = state.completedLessons.includes(lesson.id);
               } else if (lesson.type === 'challenge') {
                  score = state.scenarioScores[lesson.id];
                  isCompleted = !!score;
               }

               const LinkTarget = lesson.type === 'challenge'
                  ? `/scenario/${lesson.id}`
                  : `/lesson/${lesson.id}`;

               return (
                  <Link
                     to={isLocked ? '#' : LinkTarget}
                     key={lesson.id}
                     style={{ textDecoration: 'none', color: 'inherit', pointerEvents: isLocked ? 'none' : 'auto' }}
                  >
                     <Card style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        opacity: isLocked ? 0.6 : 1,
                        cursor: isLocked ? 'default' : 'pointer'
                     }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                           <div style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '50%',
                              background: isCompleted ? 'var(--color-success)' : 'var(--color-bg)',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              color: isCompleted ? 'white' : 'var(--color-text-secondary)'
                           }}>
                              {isCompleted ? '✓' : (isLocked ? '🔒' : (index + 1))}
                           </div>
                           <div>
                              <div style={{ fontWeight: 'bold' }}>{lesson.title}</div>
                              <div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                                 {lesson.type === 'challenge' ? 'Scenario Challenge' : 'Lesson'}
                              </div>
                           </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                           {score && <Badge color="var(--color-primary)">Score: {score}</Badge>}
                           <span style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>
                              {lesson.type === 'challenge' ? '50-75 PTS' : '10 PTS'}
                           </span>
                           {!isLocked && <span>→</span>}
                        </div>
                     </Card>
                  </Link>
               );
            })}
         </div>
      </div>
   );
}
