import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider as JotaiProvider } from 'jotai';
import StartPage from './screens/StartPage';
import Home from './screens/Home';
import AddMoney from './screens/AddMoney';
import AddSpend from './screens/AddSpend';
import Setting from './screens/Setting';
import TransDetails from './screens/TransDetails';
import { RootStackParamList } from './src/types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <JotaiProvider>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="StartPage" component={StartPage} />
            <Stack.Screen name="Home" component={Home} />
            <Stack.Screen name="AddMoney" component={AddMoney} />
            <Stack.Screen name="AddSpend" component={AddSpend} />
            <Stack.Screen name="TransDetails" component={TransDetails} />
            <Stack.Screen name="Setting" component={Setting} />
          </Stack.Navigator>
        </NavigationContainer>
      </JotaiProvider>
    </QueryClientProvider>
  );
}
