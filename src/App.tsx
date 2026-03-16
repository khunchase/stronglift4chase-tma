import { useNavigationStore } from './stores/navigation-store';
import { BottomTabBar } from './components/BottomTabBar';
import { WorkoutPage } from './pages/WorkoutPage';
import { ProgressPage } from './pages/ProgressPage';
import { ProgramPage } from './pages/ProgramPage';
import { SettingsPage } from './pages/SettingsPage';
import { ActiveWorkoutPage } from './pages/ActiveWorkoutPage';

function App() {
  const { currentTab, currentPage } = useNavigationStore();

  // Full-screen pages (no tab bar)
  if (currentPage === 'active-workout') {
    return (
      <div className="h-full flex flex-col bg-app-bg">
        <ActiveWorkoutPage />
      </div>
    );
  }

  // Tab-based layout
  const tabContent = {
    workout: <WorkoutPage />,
    progress: <ProgressPage />,
    program: <ProgramPage />,
    settings: <SettingsPage />,
  };

  return (
    <div className="h-full flex flex-col bg-app-bg">
      {tabContent[currentTab]}
      <BottomTabBar />
    </div>
  );
}

export default App;
