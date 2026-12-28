import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useGameStore } from './engine/store';
import { audioEngine } from './engine/audioEngine';
import { ActiveView } from './engine/types';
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
import { CamaDlcView } from './components/CamaDlcView';

const ZOOMED_TOOL_VIEWS = new Set<ActiveView>([
  'adam_phone',
  'zoey_phone',
  'scene',
  'evidence',
  'board',
  'browser',
  'audio',
]);

export const App: React.FC = () => {
  const { screen, activeView, tickPlaytime } = useGameStore();
  const [dlcAmbienceMode, setDlcAmbienceMode] = useState<'indoor' | 'outdoor'>('indoor');

  useEffect(() => {
    const id = window.setInterval(() => tickPlaytime(), 1000);
    return () => clearInterval(id);
  }, [tickPlaytime]);

  // Unlock Web Audio gracefully on first user gesture so ambient rain starts seamlessly
  useEffect(() => {
    const unlockOnce = () => {
      audioEngine.unlock();
    };
    window.addEventListener('pointerdown', unlockOnce, { once: true, passive: true });
    return () => window.removeEventListener('pointerdown', unlockOnce);
  }, []);

  const isOutdoor =
    screen === 'menu' ||
    screen === 'ending' ||
    (screen === 'dlc_cama' && dlcAmbienceMode === 'outdoor') ||
    (screen === 'playing' && (activeView === 'prologue' || activeView === 'scene'));

  // Sync procedural rain acoustics smoothly between outdoor exposure and indoor office window
  useEffect(() => {
    audioEngine.setRainAmbienceMode(isOutdoor ? 'outdoor' : 'indoor');
  }, [isOutdoor]);

  // Global keyboard shortcuts (Escape closes overlays or returns to desk, M mute, J dossier, N notebook)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;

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
          audioEngine.playSfx('click');
          st.dismissActBanner();
          return;
        }
        if (st.showConfrontationModal) {
          e.preventDefault();
          audioEngine.playSfx('click');
          st.setShowConfrontationModal(false);
          return;
        }
        if (st.showSaveModal) {
          e.preventDefault();
          audioEngine.playSfx('click');
          st.setShowSaveModal(false);
          return;
        }
        if (st.showDossierModal) {
          e.preventDefault();
          audioEngine.playSfx('paper');
          st.closeDossier();
          return;
        }
        if (st.showRecap) {
          e.preventDefault();
          audioEngine.playSfx('paper');
          st.setShowRecap(false);
          return;
        }
        if (st.showNotebookDrawer) {
          e.preventDefault();
          audioEngine.playSfx('paper');
          st.setShowNotebookDrawer(false);
          return;
        }
        if (
          st.screen === 'playing' &&
          st.activeIncomingCall === null &&
          ZOOMED_TOOL_VIEWS.has(st.activeView)
        ) {
          e.preventDefault();
          const returningFromPaperView =
            st.activeView === 'evidence' || st.activeView === 'board';
          st.returnToDesk();
          if (returningFromPaperView) {
            audioEngine.playSfx('paper');
          }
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
        audioEngine.playSfx('paper');
        if (st.showDossierModal) {
          st.closeDossier();
        } else {
          st.openDossier(null);
        }
        return;
      }

      if (lower === 'n' && !st.showDossierModal) {
        e.preventDefault();
        audioEngine.playSfx('paper');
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
          mode={isOutdoor ? 'outdoor' : 'indoor'}
          intensity={
            screen === 'menu'
              ? 1.05
              : isPrologue
                ? 0.95
                : screen === 'ending'
                  ? 0.55
                  : screen === 'dlc_cama'
                    ? dlcAmbienceMode === 'outdoor'
                      ? 0.65
                      : 0.35
                    : isDeskHub
                      ? 0.3
                      : 0.2
          }
        />
      </div>

      {screen === 'menu' && <MainMenu />}

      {screen === 'dlc_cama' && (
        <CamaDlcView onAmbienceModeChange={setDlcAmbienceMode} />
      )}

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
    </div>
  );
};

export default App;
