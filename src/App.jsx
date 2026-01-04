import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { UserProgressProvider } from './context/UserProgressContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import ModuleView from './pages/ModuleView';
import LessonView from './pages/LessonView';
import ScenarioView from './pages/ScenarioView';

function App() {
   return (
      <UserProgressProvider>
         <Router>
            <Layout>
               <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/module/:moduleId" element={<ModuleView />} />
                  <Route path="/lesson/:lessonId" element={<LessonView />} />
                  <Route path="/scenario/:lessonId" element={<ScenarioView />} />
                  {/* Fallback */}
                  <Route path="*" element={<Navigate to="/" replace />} />
               </Routes>
            </Layout>
         </Router>
      </UserProgressProvider>
   );
}

export default App;
