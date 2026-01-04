import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { MODULES } from '../data/modules';
import { geminiService, setApiKey, getApiKey } from '../services/gemini';
import { useUserProgress } from '../context/UserProgressContext';
import { Button, Card, ProgressBar, Badge } from '../components/UI';
import ApiKeyInput from '../components/ApiKeyInput';

export default function LessonView() {
   const { lessonId } = useParams();
   const navigate = useNavigate();
   const { completeLesson, state } = useUserProgress();

   // Find lesson and module
   let lesson, module;
   MODULES.forEach(m => {
      const l = m.lessons.find(l => l.id === lessonId);
      if (l) {
         lesson = l;
         module = m;
      }
   });

   if (!lesson) return <Navigate to="/" replace />;

   const [loading, setLoading] = useState(true);
   const [content, setContent] = useState('');
   const [mode, setMode] = useState('read'); // 'read' | 'quiz' | 'complete'
   const [quizQuestions, setQuizQuestions] = useState([]);
   const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
   const [selectedAnswers, setSelectedAnswers] = useState({});
   const [quizSubmitted, setQuizSubmitted] = useState(false);
   const [score, setScore] = useState(0);

   useEffect(() => {
      loadContent();
   }, [lessonId]);

   const loadContent = async () => {
      setLoading(true);
      const generatedContent = await geminiService.generateLessonContent(lesson.title, module.title);
      setContent(generatedContent);
      setLoading(false);
   };

   const handleStartQuiz = async () => {
      setLoading(true);
      const questions = await geminiService.generateQuiz(lesson.title);
      setQuizQuestions(questions);
      setMode('quiz');
      setLoading(false);
   };

   const handleAnswerSelect = (optionIndex) => {
      if (quizSubmitted) return;
      setSelectedAnswers({
         ...selectedAnswers,
         [currentQuestionIndex]: [optionIndex]
      });
   };

   const submitQuiz = () => {
      let correctCount = 0;
      quizQuestions.forEach((q, idx) => {
         const userAns = selectedAnswers[idx] || [];
         if (JSON.stringify(userAns.sort()) === JSON.stringify(q.correctIndices.sort())) {
            correctCount++;
         }
      });

      const finalScore = Math.round((correctCount / quizQuestions.length) * 100);
      setScore(finalScore);
      setQuizSubmitted(true);
      completeLesson(lesson.id, finalScore);
   };

   const handleFinish = () => {
      navigate(`/module/${module.id}`);
   };

   if (loading) {
      return (
         <div style={{ padding: 'var(--spacing-xl)', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', marginBottom: '16px' }}>🤖</div>
            <p>AI Sensei is preparing your lesson...</p>
         </div>
      );
   }

   return (
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>

         <ApiKeyInput onKeySaved={loadContent} />

         {/* Header */}
         <div style={{ marginBottom: 'var(--spacing-lg)' }}>
            <Button variant="secondary" onClick={() => navigate(`/module/${module.id}`)} style={{ marginBottom: 'var(--spacing-md)', fontSize: '0.9rem' }}>
               ← Back
            </Button>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
               <div>
                  <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                     {module.title}
                  </span>
                  <h1 style={{ marginTop: '4px' }}>{lesson.title}</h1>
               </div>
               {state.completedLessons.includes(lesson.id) && <Badge color="var(--color-success)">Completed</Badge>}
            </div>
         </div>

         {mode === 'read' && (
            <>
               <Card className="lesson-content" style={{ marginBottom: 'var(--spacing-lg)', lineHeight: '1.8' }}>
                  <ReactMarkdown components={{
                     h2: ({ node, ...props }) => <h2 style={{ color: 'var(--color-primary)', marginTop: '24px' }} {...props} />,
                     ul: ({ node, ...props }) => <ul style={{ paddingLeft: '20px', marginBottom: '16px' }} {...props} />,
                     li: ({ node, ...props }) => <li style={{ marginBottom: '8px' }} {...props} />
                  }}>
                     {content}
                  </ReactMarkdown>
               </Card>

               <div style={{ textAlign: 'center' }}>
                  <Button onClick={handleStartQuiz} style={{ fontSize: '1.1rem', padding: '12px 32px' }}>
                     Take Quiz & Earn Points →
                  </Button>
               </div>
            </>
         )}

         {mode === 'quiz' && (
            <Card>
               <div style={{ marginBottom: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
                     <span>Question {currentQuestionIndex + 1} of {quizQuestions.length}</span>
                     <span>{Math.round(((currentQuestionIndex + (quizSubmitted ? 1 : 0)) / quizQuestions.length) * 100)}%</span>
                  </div>
                  <ProgressBar progress={((currentQuestionIndex + (quizSubmitted ? 1 : 0)) / quizQuestions.length) * 100} />
               </div>

               <h3 style={{ fontSize: '1.25rem', marginBottom: '24px' }}>
                  {quizQuestions[currentQuestionIndex].question}
               </h3>

               <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px' }}>
                  {quizQuestions[currentQuestionIndex].options.map((opt, idx) => {
                     const isSelected = selectedAnswers[currentQuestionIndex]?.includes(idx);
                     const isCorrect = quizQuestions[currentQuestionIndex].correctIndices.includes(idx);

                     let borderColor = 'var(--color-border)';
                     let bgColor = 'white';

                     if (quizSubmitted) {
                        if (isCorrect) {
                           borderColor = 'var(--color-success)';
                           bgColor = '#e6f4ea';
                        } else if (isSelected && !isCorrect) {
                           borderColor = 'var(--color-error)';
                           bgColor = '#fce8e6';
                        }
                     } else if (isSelected) {
                        borderColor = 'var(--color-primary)';
                        bgColor = '#e8f0fe';
                     }

                     return (
                        <div
                           key={idx}
                           onClick={() => handleAnswerSelect(idx)}
                           style={{
                              padding: '16px',
                              border: `2px solid ${borderColor}`,
                              borderRadius: '8px',
                              background: bgColor,
                              cursor: quizSubmitted ? 'default' : 'pointer',
                              display: 'flex',
                              justifyContent: 'space-between'
                           }}
                        >
                           <span>{opt}</span>
                           {quizSubmitted && isCorrect && <span>✅</span>}
                           {quizSubmitted && isSelected && !isCorrect && <span>❌</span>}
                        </div>
                     );
                  })}
               </div>

               {quizSubmitted && (
                  <div style={{ padding: '16px', background: '#f8f9fa', borderRadius: '8px', marginBottom: '24px' }}>
                     <strong>Explanation: </strong> {quizQuestions[currentQuestionIndex].explanation}
                  </div>
               )}

               <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                  {!quizSubmitted ? (
                     currentQuestionIndex < quizQuestions.length - 1 ? (
                        <Button onClick={() => setCurrentQuestionIndex(curr => curr + 1)} disabled={!selectedAnswers[currentQuestionIndex]}>Next Question</Button>
                     ) : (
                        <Button onClick={submitQuiz} disabled={!selectedAnswers[currentQuestionIndex]}>Submit Quiz</Button>
                     )
                  ) : (
                     currentQuestionIndex < quizQuestions.length - 1 ? (
                        <Button onClick={() => setCurrentQuestionIndex(curr => curr + 1)}>Next</Button>
                     ) : (
                        <div style={{ textAlign: 'center', width: '100%' }}>
                           <h3 style={{ marginBottom: '16px' }}>Quiz Complete! Score: {score}%</h3>
                           <Button onClick={handleFinish}>Finish Lesson</Button>
                        </div>
                     )
                  )}
               </div>
            </Card>
         )}
      </div>
   );
}
