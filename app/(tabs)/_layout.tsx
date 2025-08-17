// app/(tabs)/_layout.tsx
import { Tabs } from 'expo-router';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarLabelStyle: { textTransform: 'none' },
      }}
    >
        <Tabs.Screen name="index" options={{ href: null }} />
      <Tabs.Screen name="employee" options={{ title: 'Employee Info' }} />
      {/* reset forms when you leave these tabs */}
      <Tabs.Screen name="signin"  options={{ title: 'Sign In',  unmountOnBlur: true }} />
      <Tabs.Screen name="signup"  options={{ title: 'Sign Up',  unmountOnBlur: true }} />
    </Tabs>
  );
}
