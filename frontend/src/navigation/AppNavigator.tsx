import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreen from "../screens/HomeScreen";
import DetailScreen from "../screens/DetailScreen";

export type RootStackParamList = {
  Home: undefined;
  Detail: { jobId: number };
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
        component={DetailScreen}
        options={{ title: "상세 정보" }}
      />
    </Stack.Navigator>
  );
}
