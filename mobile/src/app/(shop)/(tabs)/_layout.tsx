import { Tabs } from "expo-router/js-tabs";
import { colors } from "~/theme";
import { TabBar } from "~/ui/tab-bar";

export default function TabsLayout() {
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.canvas } }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="khata" />
      <Tabs.Screen name="items" />
      <Tabs.Screen name="more" />
    </Tabs>
  );
}
