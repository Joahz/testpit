import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import { T } from '../../ui';

const tabs = [
  ['index', 'Gifts', 'gift'],
  ['shopping', 'Shopping', 'cart'],
  ['received', 'Received', 'heart'],
  ['ideas', 'Next year', 'bulb'],
  ['people', 'People', 'people'],
];

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: T.red, tabBarInactiveTintColor: T.mute, tabBarStyle: { backgroundColor: T.tag, borderTopColor: T.line } }}>
      {tabs.map(([name, title, icon]) => (
        <Tabs.Screen key={name} name={name} options={{
          title,
          tabBarIcon: ({ color, focused, size }) => <Ionicons name={focused ? icon : `${icon}-outline`} color={color} size={size} />,
        }} />
      ))}
    </Tabs>
  );
}
