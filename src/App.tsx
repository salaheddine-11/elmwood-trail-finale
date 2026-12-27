import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, X } from 'lucide-react';
import { useGameStore } from './engine/store';
import { AtmosphereCanvas } from './components/AtmosphereCanvas';
import { MainMenu } from './components/MainMenu';
import { RecapModal } from './components/RecapModal';
import { WorkstationHUD } from './components/WorkstationHUD';
import { PhoneDevice } from './components/PhoneDevice';
import { SceneExplorer } from './components/SceneExplorer';
import { EvidenceDesk } from './components/EvidenceDesk';
import { SuspectBoard } from './components/SuspectBoard';
import { RiverstoneBrowser } from './components/RiverstoneBrowser';
import { AudioForensicsLab } from './components/AudioForensicsLab';
import { FinalConfrontationModal } from './components/FinalConfrontationModal';
import { EndingScreen } from './components/EndingScreen';

export const App: React.FC = () => {
  const {
    screen,
    activeTab,
    notifications,
    dismissNotification,
    setActiveTab,
    tickPlaytime,
  } = useGameStore();

  useEffect(() => {
    const id = window.setInterval(() => tickPlaytime(), 1000);
    return () => clearInterval(id);
  }, [tickPlaytime]);

  return (
    <div className="relative w-screen h-screen bg-[#070b10] text-slate-100 overflow-hidden select-none">
      <AtmosphereCanvas intensity={screen === 'menu' ? 1.15 : 0.45} />

      {screen === 'menu' && <MainMenu />}

      {screen === 'playing' && (
        <div className="relative z-10 w-full h-full flex flex-col">
          <WorkstationHUD />

          <main className="flex-1 min-h-0 relative overflow-hidden">
            {activeTab === 'workstation' && <PhoneDevice />}
            {activeTab === 'scene' && <SceneExplorer />}
            {activeTab === 'desk' && <EvidenceDesk />}
            {activeTab === 'board' && <SuspectBoard />}
            {activeTab === 'browser' && <RiverstoneBrowser />}
            {activeTab === 'audio' && <AudioForensicsLab />}
          </main>
        </div>
      )}

      {screen === 'ending' && <EndingScreen />}

      {/* Modals */}
      <RecapModal />
      <FinalConfrontationModal />

      {/* Live Detective Toast Notifications */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm pointer-events-none">
        <AnimatePresence>
          {notifications.map((n) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              className="pointer-events-auto rounded-2xl bg-[#0c1421]/96 backdrop-blur-xl border border-amber-500/45 shadow-2xl p-4 flex items-start gap-3"
            >
              <Bell className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-amber-200">{n.title}</div>
                <p className="text-[11px] text-slate-300 leading-relaxed mt-0.5">{n.body}</p>
                {n.tab && (
                  <button
                    onClick={() => {
                      setActiveTab(n.tab!);
                      dismissNotification(n.id);
                    }}
                    className="mt-2 text-[11px] font-bold text-teal-400 hover:text-teal-300 cursor-pointer"
                  >
                    Open Tab →
                  </button>
                )}
              </div>
              <button
                onClick={() => dismissNotification(n.id)}
                className="text-slate-500 hover:text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default App;
