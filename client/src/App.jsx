import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { AppRoutes } from './routes/AppRoutes';
import { IntroQuoteOverlay } from './components/common/IntroQuoteOverlay';
import { LiquidCursor } from './components/common/LiquidCursor';

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ThemeProvider>
          <AuthProvider>
            <LiquidCursor />
            <IntroQuoteOverlay />
            <AppRoutes />
          </AuthProvider>
        </ThemeProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
