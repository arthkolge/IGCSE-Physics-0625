import React from 'react';
import { useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { CommandPalette } from './components/layout/CommandPalette';
import { DashboardView } from './components/dashboard/DashboardView';
import { TopicHubView } from './components/topics/TopicHubView';
import { FormulaSheetView } from './components/formulas/FormulaSheetView';
import { QuizView } from './components/quiz/QuizView';
import { PastPaperTrackerView } from './components/tracker/PastPaperTrackerView';
import { FlashcardsView } from './components/flashcards/FlashcardsView';
import { MistakeNotebookView } from './components/mistakes/MistakeNotebookView';
import { LabsHubView } from './components/labs/LabsHubView';
import { RevisionSheetView } from './components/revision/RevisionSheetView';

export function App() {
  const { activeView } = useApp();

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardView />;
      case 'topics':
        return <TopicHubView />;
      case 'formulas':
        return <FormulaSheetView />;
      case 'quiz':
        return <QuizView />;
      case 'tracker':
        return <PastPaperTrackerView />;
      case 'flashcards':
        return <FlashcardsView />;
      case 'mistakes':
        return <MistakeNotebookView />;
      case 'labs':
        return <LabsHubView />;
      case 'revision':
        return <RevisionSheetView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f5f7fb] text-slate-900 dark:bg-[#090e1a] dark:text-slate-100">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
          {renderView()}
        </main>
      </div>
      <CommandPalette />
    </div>
  );
}

export default App;
