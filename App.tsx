import React from 'react'
import { StatusBar } from 'expo-status-bar'
import { NavigationContainer } from '@react-navigation/native'
import { createStackNavigator } from '@react-navigation/stack'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { StyleSheet } from 'react-native'

// Screens
import { AttractScreen } from './src/screens/AttractScreen'
import { LayoutSelectionScreen } from './src/screens/LayoutSelectionScreen'
import { CameraCaptureScreen } from './src/screens/CameraCaptureScreen'
import { PhotoPreviewScreen } from './src/screens/PhotoPreviewScreen'
import { TemplateBrandingScreen } from './src/screens/TemplateBrandingScreen'
import { DeliveryPaymentScreen } from './src/screens/DeliveryPaymentScreen'
import { SuccessScreen } from './src/screens/SuccessScreen'
import { AdminScreen } from './src/screens/AdminScreen'
import { PinEntryScreen } from './src/screens/PinEntryScreen'

// Types
import { RootStackParamList } from './src/types/navigation'

const Stack = createStackNavigator<RootStackParamList>()
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
})

export default function App() {
  return (
    <GestureHandlerRootView style={styles.container}>
      <QueryClientProvider client={queryClient}>
        <NavigationContainer>
          <StatusBar style="light" backgroundColor="#1a1a2e" />
          <Stack.Navigator
            initialRouteName="Attract"
            screenOptions={{
              headerShown: false,
              gestureEnabled: false, // Disable swipe back for kiosk mode
              animationEnabled: true,
            }}
          >
            <Stack.Screen name="Attract" component={AttractScreen} />
            <Stack.Screen name="LayoutSelection" component={LayoutSelectionScreen} />
            <Stack.Screen name="CameraCapture" component={CameraCaptureScreen} />
            <Stack.Screen name="PhotoPreview" component={PhotoPreviewScreen} />
            <Stack.Screen name="TemplateBranding" component={TemplateBrandingScreen} />
            <Stack.Screen name="DeliveryPayment" component={DeliveryPaymentScreen} />
            <Stack.Screen name="Success" component={SuccessScreen} />
            <Stack.Screen name="PinEntry" component={PinEntryScreen} />
            <Stack.Screen name="Admin" component={AdminScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </QueryClientProvider>
    </GestureHandlerRootView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
})