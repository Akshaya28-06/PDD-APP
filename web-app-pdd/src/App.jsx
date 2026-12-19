import React from 'react';
import { MedicalTranslatorApp } from './components/MedicalTranslatorApp';
import { GlobalErrorBoundary } from './components/GlobalErrorBoundary';

export function App() {
  return (
    <GlobalErrorBoundary>
      <MedicalTranslatorApp />
    </GlobalErrorBoundary>
  );
}

export default App;
