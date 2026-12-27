import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, X } from 'lucide-react';
import { useGameStore } from './engine/store';
import { WorkspaceTab } from './engine/types';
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
import { ActTitleCard } from './components/ActTitleCard';
import { IncomingCallOverlay } from './components/IncomingCallOverlay';
import { CaseDossierModal } from './components/CaseDossierModal';
import { SaveLoadModal } from './components/SaveLoadModal';

const TAB_HOTKEYS: Record<string, WorkspaceTab> = {
  '1': 'workstation',
  '2': 'scene',
  '3': 'desk',
  '4': 'board',
  '5': 'browser',
  '6': 'audio',
};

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

  // Global keyboard shortcuts (1-6 tabs, J dossier, M mute, Esc close modals)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const st = useGameStore.getState();

      if (e.key === 'Escape') {
        if (st.activeActBanner !== null) {
          e.preventDefault();
          st.dismissActBanner();
          return;
        }
        if (st.showSaveModal) {
          e.preventDefault();
          st.setShowSaveModal(false);
          return;
        }
        if (st.showDossierModal) {
          e.preventDefault();
          st.closeDossier();
          return;
        }
        if (st.showRecap) {
          e.preventDefault();
          st.setShowRecap(false);
          return;
        }
        return;
      }

      const lower = e.key.toLowerCase();

      if (lower === 'm') {
        e.preventDefault();
        st.toggleMute();
        return;
      }

      if (st.screen !== 'playing') return;

      const hasBlockingOverlay =
        st.activeActBanner !== null ||
        st.showRecap ||
        st.showSaveModal ||
        st.showConfrontationModal;

      if (hasBlockingOverlay) return;

      if (lower === 'j') {
        e.preventDefault();
        if (st.showDossierModal) {
          st.closeDossier();
        } else {
          st.openDossier(null);
        }
        return;
      }

      if (st.showDossierModal) return;

      const mappedTab = TAB_HOTKEYS[e.key];
      if (mappedTab && mappedTab !== st.activeTab) {
        e.preventDefault();
        st.setActiveTab(mappedTab);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="relative w-screen h-screen bg-[#070b10] text-slate-100 overflow-hidden select-none">
      {/* Stacking-context wrapper keeps rain behind workstation (z-0) on playing, atmospheric (z-20) on menu/ending */}
      <div
        className={`fixed inset-0 pointer-events-none ${
          screen === 'playing' ? 'z-0' : 'z-20'
        }`}
      >
        <AtmosphereCanvas
          intensity={screen === 'menu' ? 1.15 : screen === 'ending' ? 0.65 : 0.35}
        />
      </div>

      {screen === 'menu' && <MainMenu />}

      {screen === 'playing' && (
        <div className="relative z-10 w-full h-full flex flex-col">
          <WorkstationHUD />

          <main className="flex-1 min-h-0 relative overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
                className="w-full h-full"
              >
                {activeTab === 'workstation' && <PhoneDevice />}
                {activeTab === 'scene' && <SceneExplorer />}
                {activeTab === 'desk' && <EvidenceDesk />}
                {activeTab === 'board' && <SuspectBoard />}
                {activeTab === 'browser' && <RiverstoneBrowser />}
                {activeTab === 'audio' && <AudioForensicsLab />}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      )}

      {screen === 'ending' && <EndingScreen />}

      {/* Overlays & Modals */}
      <ActTitleCard />
      <IncomingCallOverlay />
      <CaseDossierModal />
      <SaveLoadModal />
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
                    type="button"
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
                type="button"
                onClick={() => dismissNotification(n.id)}
                className="text-slate-500 hover:text-slate-200 cursor-pointer"
                aria-label="Dismiss Notification"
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

