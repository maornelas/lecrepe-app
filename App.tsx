/**
 * Main App entry point with navigation
 * This uses AppNavigator to handle all screens
 */
import React from 'react';
import AppNavigator from './src/navigation/AppNavigator';

const App: React.FC = () => {
  return <AppNavigator />;
};

export default App;
