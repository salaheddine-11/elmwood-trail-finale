import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, X } from 'lucide-react';
import { useGameStore } from './engine/store';
import { AtmosphereCanvas } from './components/AtmosphereCanvas';
import { MainMenu } from './components/MainMenu';
import { PrologueIntro } from './components/PrologueIntro';
import { DeskHub } from './components/DeskHub';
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

export const App: React.FC = () => {
  const {
    screen,
    activeView,
    notifications,
    dismissNotification,
    setActiveView,
    tickPlaytime,
  } = useGameStore();

  useEffect(() => {
    const id = window.setInterval(() => tickPlaytime(), 1000);
    return () => clearInterval(id);
  }, [tickPlaytime]);

  // Global keyboard shortcuts (Escape closes overlays, M mute, J dossier, N field notebook)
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
        if (st.showNotebookDrawer) {
          e.preventDefault();
          st.setShowNotebookDrawer(false);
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

      if (st.screen !== 'playing' || st.activeView === 'prologue') return;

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

      if (lower === 'n' && !st.showDossierModal) {
        e.preventDefault();
        st.setShowNotebookDrawer(!st.showNotebookDrawer);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const isPrologue = screen === 'playing' && activeView === 'prologue';
  const isDeskHub = screen === 'playing' && activeView === 'desk_hub';
  const isPhoneView = activeView === 'adam_phone' || activeView === 'zoey_phone';

  // Keep PhoneDevice mounted smoothly when toggling between Adam's Phone & Zoey's Phone
  const viewTransitionKey = isPhoneView ? 'phone_workspace' : activeView;

  return (
    <div className="relative w-screen h-screen bg-[#0B0C0E] text-[#EAE4D9] overflow-hidden select-none">
      {/* Subtle rain & atmospheric depth: behind gameplay views, softly forward on menu/prologue/ending */}
      <div
        className={`fixed inset-0 pointer-events-none ${
          screen === 'playing' && !isPrologue ? 'z-0' : 'z-20'
        }`}
      >
        <AtmosphereCanvas
          intensity={
            screen === 'menu'
              ? 1.05
              : isPrologue
                ? 0.95
                : screen === 'ending'
                  ? 0.55
                  : isDeskHub
                    ? 0.3
                    : 0.2
          }
        />
      </div>

      {screen === 'menu' && <MainMenu />}

      {screen === 'playing' && (
        <div className="relative z-10 w-full h-full flex flex-col">
          {!isPrologue && <WorkstationHUD />}

          <main className="flex-1 min-h-0 relative overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={viewTransitionKey}
                initial={{ opacity: 0, scale: isDeskHub ? 1.01 : 0.992 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: isDeskHub ? 0.994 : 0.996 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="w-full h-full"
              >
                {activeView === 'prologue' && <PrologueIntro />}
                {activeView === 'desk_hub' && <DeskHub />}
                {isPhoneView && <PhoneDevice />}
                {activeView === 'scene' && <SceneExplorer />}
                {activeView === 'evidence' && <EvidenceDesk />}
                {activeView === 'board' && <SuspectBoard />}
                {activeView === 'browser' && <RiverstoneBrowser />}
                {activeView === 'audio' && <AudioForensicsLab />}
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

      {/* Grounded Noir Case Notifications */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm pointer-events-none">
        <AnimatePresence>
          {notifications.map((n) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, x: 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="pointer-events-auto rounded-sm bg-[#141518]/96 backdrop-blur-md border border-[#EAE4D9]/15 border-l-2 border-l-[#B8935A] shadow-[0_18px_42px_rgba(0,0,0,0.72)] p-4 flex items-start gap-3"
            >
              <Bell className="w-4 h-4 text-[#B8935A] shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <div className="font-serif-noir text-xs font-bold text-[#EAE4D9] tracking-wide">
                  {n.title}
                </div>
                <p className="text-[11px] text-[#A39B8F] leading-relaxed mt-1">{n.body}</p>
                {n.tab && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveView(n.tab!);
                      dismissNotification(n.id);
                    }}
                    className="mt-2 text-[11px] font-medium text-[#B8935A] hover:text-[#EAE4D9] underline underline-offset-4 decoration-[#9A7843]/70 cursor-pointer transition"
                  >
                    Inspect Lead →
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissNotification(n.id)}
                className="text-[#6E685F] hover:text-[#EAE4D9] cursor-pointer transition"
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
