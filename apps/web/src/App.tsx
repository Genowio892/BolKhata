import React, { Suspense, lazy } from 'react';
import { isRtlLanguage } from '@bolkhata/i18n';
import { useAppStore } from './state/useAppStore';
import { HomeScreen } from './screens/HomeScreen';

const OnboardingScreen = lazy(() => import('./screens/OnboardingScreen').then((m) => ({ default: m.OnboardingScreen })));
const UdhaarScreen = lazy(() => import('./screens/SecondaryScreens').then((m) => ({ default: m.UdhaarScreen })));
const StockScreen = lazy(() => import('./screens/SecondaryScreens').then((m) => ({ default: m.StockScreen })));
const SettingsScreen = lazy(() => import('./screens/SecondaryScreens').then((m) => ({ default: m.SettingsScreen })));
const HisaabScreen = lazy(() => import('./screens/SecondaryScreens').then((m) => ({ default: m.HisaabScreen })));

export interface AppControllerProps {
  readonly onRequestMic: () => Promise<boolean>;
  readonly onMicToggle: () => void;
  readonly onConfirmPending: () => void;
  readonly onCancelPending: () => void;
  readonly onUndo: () => void;
  readonly onShareWhatsApp: (customerId: string) => void;
  readonly onParseTranscript: (transcript: string) => Promise<void>;
}

export const App: React.FC<AppControllerProps> = (props) => {
  const { screen, settings } = useAppStore();
  const dir = isRtlLanguage(settings.languageId) ? 'rtl' : 'ltr';
  return (
    <div dir={dir} style={{ fontSize: `${String(settings.fontSizeSp)}px` }} className="font-indic">
      <Suspense fallback={<div className="p-8 text-center">...</div>}>
        {screen === 'onboarding' && <OnboardingScreen onRequestMic={props.onRequestMic} />}
        {screen === 'home' && <HomeScreen onMicToggle={props.onMicToggle} onConfirmPending={props.onConfirmPending} onCancelPending={props.onCancelPending} onUndo={props.onUndo} onParseTranscript={props.onParseTranscript} />}
        {screen === 'udhaar' && <UdhaarScreen onShareWhatsApp={props.onShareWhatsApp} />}
        {screen === 'stock' && <StockScreen />}
        {screen === 'hisaab' && <HisaabScreen />}
        {screen === 'settings' && <SettingsScreen />}
      </Suspense>
    </div>
  );
};
