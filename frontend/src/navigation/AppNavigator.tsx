import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import type { Job } from "../data/jobs";
import HomeScreen from "../screens/HomeScreen";
import SearchScreen from "../screens/SearchScreen";
import JobListScreen from "../screens/JobListScreen";
import JobDetailScreen from "../screens/JobDetailScreen";
import ComingSoonScreen from "../screens/ComingSoonScreen";

// 공통 목록/상세 파라미터
type ListParams = {
  category?: string;
  sido?: string;
  sigungu?: string;
  keyword?: string;
};

// 홈 탭 스택
export type HomeStackParamList = {
  Home: undefined;
  JobList: ListParams;
  Detail: { job: Job };
};
// 검색 탭 스택
export type SearchStackParamList = {
  Search: undefined;
  JobList: ListParams;
  Detail: { job: Job };
};

const HStack = createNativeStackNavigator<HomeStackParamList>();
function HomeStack() {
  return (
    <HStack.Navigator>
      <HStack.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: "시니어 채용" }}
      />
      <HStack.Screen
        name="JobList"
        component={JobListScreen}
        options={{ title: "공고 목록" }}
      />
      <HStack.Screen
        name="Detail"
        component={JobDetailScreen}
        options={{ title: "상세 정보" }}
      />
    </HStack.Navigator>
  );
}

const SStack = createNativeStackNavigator<SearchStackParamList>();
function SearchStack() {
  return (
    <SStack.Navigator>
      <SStack.Screen
        name="Search"
        component={SearchScreen}
        options={{ title: "검색" }}
      />
      <SStack.Screen
        name="JobList"
        component={JobListScreen}
        options={{ title: "공고 목록" }}
      />
      <SStack.Screen
        name="Detail"
        component={JobDetailScreen}
        options={{ title: "상세 정보" }}
      />
    </SStack.Navigator>
  );
}

const Tab = createBottomTabNavigator();

export default function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: "#1976d2",
        tabBarInactiveTintColor: "#999",
        tabBarLabelStyle: { fontSize: 13 },
        tabBarStyle: { height: 64, paddingBottom: 8, paddingTop: 6 },
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
            홈: "home",
            검색: "search",
            즐겨찾기: "heart",
            내정보: "person",
          };
          return (
            <Ionicons
              name={icons[route.name] ?? "ellipse"}
              size={size}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen name="홈" component={HomeStack} />
      <Tab.Screen name="검색" component={SearchStack} />
      <Tab.Screen name="즐겨찾기" component={ComingSoonScreen} />
      <Tab.Screen name="내정보" component={ComingSoonScreen} />
    </Tab.Navigator>
  );
}
