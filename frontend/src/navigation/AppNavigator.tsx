import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import type { Job } from "../data/jobs";
import HomeScreen from "../screens/HomeScreen";
import SearchScreen from "../screens/SearchScreen";
import JobListScreen from "../screens/JobListScreen";
import JobDetailScreen from "../screens/JobDetailScreen";
import ComingSoonScreen from "../screens/ComingSoonScreen";
import SavedJobsScreen from "../screens/SavedJobsScreen";
import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import MyProfileScreen from "../screens/MyProfileScreen";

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
  Detail: { job?: Job; jobId?: string };
};
// 검색 탭 스택
export type SearchStackParamList = {
  Search: undefined;
  JobList: ListParams;
  Detail: { job?: Job; jobId?: string };
};
// 즐겨찾기 탭 스택
export type SavedJobsStackParamList = {
  SavedJobs: undefined;
  Detail: { job?: Job; jobId?: string };
};
// 내정보 탭 스택
export type MyProfileStackParamList = {
  MyProfile: undefined;
};

// 최상위 루트 스택 (모달 형태의 로그인/회원가입 팝업 지원용)
export type RootStackParamList = {
  Tabs: undefined;
  Login: { redirectTo?: string; redirectParams?: any } | undefined;
  Register: { redirectTo?: string; redirectParams?: any } | undefined;
};

const HStack = createNativeStackNavigator<HomeStackParamList>();
function HomeStack() {
  return (
    <HStack.Navigator>
      <HStack.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: "시니어 채용", headerShown: false }}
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
        options={{ title: "검색", headerShown: false }}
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

const SavedJobsStack = createNativeStackNavigator<SavedJobsStackParamList>();
function SavedJobsTab() {
  return (
    <SavedJobsStack.Navigator>
      <SavedJobsStack.Screen
        name="SavedJobs"
        component={SavedJobsScreen}
        options={{ title: "내가 찜한 일자리", headerShown: false }}
      />
      <SavedJobsStack.Screen
        name="Detail"
        component={JobDetailScreen}
        options={{ title: "상세 정보" }}
      />
    </SavedJobsStack.Navigator>
  );
}

const ProfileStack = createNativeStackNavigator<MyProfileStackParamList>();
function MyProfileTab() {
  return (
    <ProfileStack.Navigator>
      <ProfileStack.Screen
        name="MyProfile"
        component={MyProfileScreen}
        options={{ title: "내 정보", headerShown: false }}
      />
    </ProfileStack.Navigator>
  );
}

const Tab = createBottomTabNavigator();
function TabNavigator() {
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
      <Tab.Screen name="즐겨찾기" component={SavedJobsTab} />
      <Tab.Screen name="내정보" component={MyProfileTab} />
    </Tab.Navigator>
  );
}

const RootStack = createNativeStackNavigator<RootStackParamList>();
export default function AppNavigator() {
  return (
    <RootStack.Navigator>
      <RootStack.Screen
        name="Tabs"
        component={TabNavigator}
        options={{ headerShown: false }}
      />
      <RootStack.Screen
        name="Login"
        component={LoginScreen}
        options={{ title: "로그인", headerShown: true }}
      />
      <RootStack.Screen
        name="Register"
        component={RegisterScreen}
        options={{ title: "회원가입", headerShown: true }}
      />
    </RootStack.Navigator>
  );
}
