import React, { useState } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { MODULES } from '../data/modules';
import { geminiService, getApiKey } from '../services/gemini';
import { useUserProgress } from '../context/UserProgressContext';
import { Button, Card, ProgressBar, Badge } from '../components/UI';

import ApiKeyInput from '../components/ApiKeyInput';

export default function ScenarioView() {
   const { lessonId } = useParams(); // actually scenario ID e.g. "1.challenge"
   const navigate = useNavigate();
   const { submitScenario, state } = useUserProgress();

   let lesson, module;
   MODULES.forEach(m => {
      const l = m.lessons.find(l => l.id === lessonId);
      if (l) {
         lesson = l;
         module = m;
      }
   });

   if (!lesson) return <Navigate to="/" replace />;

   const [answer, setAnswer] = useState('');
   const [isSubmitting, setIsSubmitting] = useState(false);
   const [result, setResult] = useState(null); // {score, breakdown, feedback, suggestions}

   const handleSubmit = async () => {
      if (answer.length < 50) {
         alert("Please write a bit more detailed answer (min 50 chars).");
         return;
      }

      setIsSubmitting(true);
      const evaluation = await geminiService.evaluateScenario(lesson.description, answer);

      // Scale score to 50-75 points? No, the rubric is 0-100 logic score.
      // The points awarded in game are handled by the context based on this score.
      // Let's simplify:
      // If score > 80, award 75 points.
      // If score > 50, award 50 points.

      // Actually the context just adds whatever we pass.
      // Let's pass the raw score (0-100) and let context decide?
      // The spec says: "Points: 50 base, up to 75 for excellent answers"

      let pointsAwarded = 50;
      if (evaluation.score >= 80) pointsAwarded = 75;
      else if (evaluation.score < 40) pointsAwarded = 25; // low effort

      submitScenario(lessonId, pointsAwarded);

      setResult({ ...evaluation, pointsAwarded });
      setIsSubmitting(false);
   };

   return (
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>

         <ApiKeyInput />

         {/* Header */}
         <div style={{ marginBottom: 'var(--spacing-lg)' }}>
            <Button variant="secondary" onClick={() => navigate(`/module/${module.id}`)} style={{ marginBottom: 'var(--spacing-md)', fontSize: '0.9rem' }}>
               ← Back
            </Button>
            <h1 style={{ marginBottom: '8px' }}>⚔️ Scenario Challenge</h1>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--color-text-secondary)', fontWeight: 'normal' }}>
               {lesson.title}
            </h2>
         </div>

         <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
            <Card>
               <h3 style={{ marginTop: 0 }}>The Situation</h3>
               <p style={{ fontSize: '1.1rem', lineHeight: '1.6' }}>{lesson.description}</p>
            </Card>

            {!result ? (
               <Card>
                  <h3 style={{ marginTop: 0 }}>Your Approach</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', marginBottom: '16px' }}>
                     Think like a PM. Structure your answer. Consider users, data, and business goals.
                  </p>
                  <textarea
                     value={answer}
                     onChange={(e) => setAnswer(e.target.value)}
                     placeholder="Write your response here..."
                     style={{
                        width: '100%',
                        minHeight: '200px',
                        padding: '16px',
                        fontSize: '1rem',
                        borderRadius: '8px',
                        border: '1px solid var(--color-border)',
                        fontFamily: 'inherit',
                        resize: 'vertical',
                        marginBottom: '16px'
                     }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                     <Button onClick={handleSubmit} disabled={isSubmitting || answer.length < 10}>
                        {isSubmitting ? 'Analyzing...' : 'Submit Response'}
                     </Button>
                  </div>
               </Card>
            ) : (
               <div className="fade-in">
                  <Card style={{ border: '2px solid var(--color-primary)', background: '#F8F9FA' }}>
                     <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                        <h2 style={{ fontSize: '2.5rem', margin: '0 0 8px 0', color: 'var(--color-primary)' }}>
                           {result.score}/100
                        </h2>
                        <Badge color="var(--color-success)">+{result.pointsAwarded} XP Earned</Badge>
                     </div>

                     <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                        {Object.entries(result.breakdown).map(([key, val]) => (
                           <div key={key} style={{ background: 'white', padding: '12px', borderRadius: '8px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                              <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)', textTransform: 'capitalize', marginBottom: '4px' }}>
                                 {key}
                              </div>
                              <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{val}/25</div>
                           </div>
                        ))}
                     </div>

                     <div style={{ marginBottom: '24px' }}>
                        <h3>Feedback</h3>
                        <p>{result.feedback}</p>
                     </div>

                     {result.suggestions && result.suggestions.length > 0 && (
                        <div style={{ marginBottom: '24px' }}>
                           <h3>Suggestions for Improvment</h3>
                           <ul style={{ paddingLeft: '20px' }}>
                              {result.suggestions.map((s, i) => <li key={i}>{s}</li>)}
                           </ul>
                        </div>
                     )}

                     <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <Button onClick={() => navigate(`/module/${module.id}`)}>
                           Return to Module
                        </Button>
                     </div>
                  </Card>
               </div>
            )}
         </div>
      </div>
   );
}
