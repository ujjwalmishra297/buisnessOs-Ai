import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import AppRoutes from './routes/AppRoutes';
import { useStore } from './hooks/useStore';

function App() {
  const initTheme = useStore((state) => state.initTheme);

  // Apply default premium theme (dark) on startup
  useEffect(() => {
    initTheme();
  }, [initTheme]);

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
