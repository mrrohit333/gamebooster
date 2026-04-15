import React from 'react';
import { StatusBar } from 'react-native';
import AppNavigator from './src/navigation/AppNavigator';

const App = () => {
  return (
    <>
      <StatusBar
        backgroundColor="#0A0E1A"
        barStyle="light-content"
        translucent={false}
      />
      <AppNavigator />
    </>
  );
};

export default App;
