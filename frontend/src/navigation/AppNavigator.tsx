import { createNativeStackNavigator } from "@react-navigation/native-stack";
import type { Job } from "../data/jobs";
import HomeScreen from "../screens/HomeScreen";
import JobDetailScreen from "../screens/JobDetailScreen";

export type RootStackParamList = {
  Home: undefined;
  Detail: { job: Job };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <Stack.Navigator initialRouteName="Home">
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: "시니어 채용" }}
      />
      <Stack.Screen
        name="Detail"
        component={JobDetailScreen}
        options={{ title: "상세 정보" }}
      />
    </Stack.Navigator>
  );
}