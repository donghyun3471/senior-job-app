import { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
  Alert,
  Animated,
  ScrollView,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { HomeStackParamList } from "../navigation/AppNavigator";
import type { Job } from "../data/jobs";
import { fetchSavedJobs, deleteSavedJob } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { SafeAreaView } from "react-native-safe-area-context";

type Props = NativeStackScreenProps<HomeStackParamList, "JobList">; // Reusing props type compatible with navigation

export default function SavedJobsScreen({ navigation }: { navigation: any }) {
  const { isLoggedIn } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [isOffline, setIsOffline] = useState(false);

  const loadSavedJobs = () => {
    setError("");
    setIsOffline(false);
    return fetchSavedJobs()
      .then((data) => {
        setJobs(data);
        if ((data as any).isOfflineData) {
          setIsOffline(true);
        }
      })
      .catch(() => setError("즐겨찾기 목록을 불러오지 못했어요."));
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadSavedJobs().finally(() => setRefreshing(false));
  };

  const onRemove = async (jobId: string) => {
    try {
      const success = await deleteSavedJob(jobId);
      if (success) {
        setJobs((prev) => prev.filter((job) => job.id !== jobId));
      } else {
        Alert.alert("오류", "즐겨찾기 해제에 실패했습니다.");
      }
    } catch (e) {
      Alert.alert("오류", "네트워크 오류가 발생했습니다.");
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      setLoading(true);
      loadSavedJobs().finally(() => setLoading(false));
    } else {
      setJobs([]);
      setLoading(false);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    // Focus listener to refresh when switching to this tab
    const unsubscribe = navigation.addListener("focus", () => {
      if (isLoggedIn) {
        setLoading(true);
        loadSavedJobs().finally(() => setLoading(false));
      }
    });
    return unsubscribe;
  }, [navigation, isLoggedIn]);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>내가 찜한 일자리</Text>
        {isLoggedIn && <Text style={styles.countText}>총 {jobs.length}건</Text>}
      </View>

      {isOffline && (
        <View style={styles.offlineBanner}>
          <Text style={styles.offlineText}>
            ⚠️ 인터넷 연결 없음 (보관된 정보 표시됨)
          </Text>
        </View>
      )}

      {!isLoggedIn ? (
        <View style={styles.centerContainer}>
          <Text style={styles.lockIcon}>🔒</Text>
          <Text style={styles.noLoginText}>
            즐겨찾기 조회를 위해{"\n"}로그인이 필요합니다.
          </Text>
          <Text style={styles.noLoginSubText}>
            회원으로 가입하시면 나의 맞춤 일자리 관리 및{"\n"}즐겨찾기 기능을
            사용할 수 있습니다.
          </Text>
          <TouchableOpacity
            style={styles.loginBtn}
            onPress={() => navigation.navigate("Login")}
          >
            <Text style={styles.loginBtnText}>로그인하러 가기</Text>
          </TouchableOpacity>
        </View>
      ) : loading ? (
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </ScrollView>
      ) : error && jobs.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.centerText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={onRefresh}>
            <Text style={styles.retryText}>다시 시도</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={jobs}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          contentContainerStyle={{ padding: 16 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#1976d2"]}
              tintColor="#1976d2"
            />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>⭐</Text>
              <Text style={styles.emptyText}>아직 찜한 일자리가 없어요.</Text>
              <Text style={styles.emptySubText}>
                마음에 드는 일자리 공고를 찾으면{"\n"}하트를 눌러 찜해보세요!
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <TouchableOpacity
                style={styles.cardMain}
                onPress={() => navigation.navigate("Detail", { job: item })}
              >
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.location}>📍 {item.location}</Text>
                <View style={styles.badgeRow}>
                  {item.empType ? (
                    <View style={styles.empBadge}>
                      <Text style={styles.empText}>{item.empType}</Text>
                    </View>
                  ) : null}
                  {item.pay ? (
                    <View
                      style={[
                        styles.statusBadge,
                        item.pay.includes("마감") && styles.statusBadgeClosed,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          item.pay.includes("마감") && styles.statusTextClosed,
                        ]}
                      >
                        {item.pay}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.removeBtn}
                onPress={() => onRemove(item.id)}
              >
                <Text style={styles.removeBtnText}>❤️</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerTitle: { fontSize: 24, fontWeight: "bold", color: "#222" },
  countText: { fontSize: 17, color: "#666" },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#f5f5f5",
  },
  centerText: { fontSize: 18, color: "#666" },
  retryBtn: {
    marginTop: 12,
    backgroundColor: "#1976d2",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardMain: { flex: 1, marginRight: 12 },
  title: { fontSize: 21, fontWeight: "bold", marginBottom: 6, color: "#222" },
  location: { fontSize: 16, color: "#666", marginBottom: 10 },
  statusBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#e6f4ea",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusBadgeClosed: {
    backgroundColor: "#ffebee",
  },
  statusText: { fontSize: 15, color: "#1b7e3c", fontWeight: "500" },
  statusTextClosed: {
    color: "#d32f2f",
  },
  removeBtn: {
    padding: 12,
    justifyContent: "center",
    alignItems: "center",
    minWidth: 48,
    minHeight: 48,
  },
  removeBtnText: { fontSize: 28 },
  empty: { alignItems: "center", paddingVertical: 80, gap: 12 },
  emptyIcon: { fontSize: 50 },
  emptyText: { fontSize: 20, fontWeight: "bold", color: "#555" },
  emptySubText: {
    fontSize: 16,
    color: "#999",
    textAlign: "center",
    lineHeight: 22,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#f5f5f5",
    gap: 16,
  },
  offlineBanner: {
    backgroundColor: "#fff3cd",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ffeeba",
    alignItems: "center",
  },
  offlineText: {
    color: "#856404",
    fontSize: 16,
    fontWeight: "bold",
  },
  lockIcon: { fontSize: 60, marginBottom: 12 },
  noLoginText: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#222",
    textAlign: "center",
    lineHeight: 30,
  },
  noLoginSubText: {
    fontSize: 16,
    color: "#888",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 16,
  },
  loginBtn: {
    backgroundColor: "#1976d2",
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    minHeight: 54,
    justifyContent: "center",
  },
  loginBtnText: { color: "#fff", fontSize: 19, fontWeight: "bold" },
  badgeRow: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  empBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#e3f2fd",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
  },
  empText: { fontSize: 15, color: "#1976d2", fontWeight: "500" },
});

function SkeletonCard() {
  const animatedValue = useState(new Animated.Value(0.3))[0];

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 0.7,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [animatedValue]);

  return (
    <Animated.View
      style={[styles.card, { opacity: animatedValue, borderColor: "#e0e0e0" }]}
    >
      <View style={{ flex: 1, gap: 12 }}>
        {/* Title Mock */}
        <View
          style={{
            height: 24,
            backgroundColor: "#e0e0e0",
            borderRadius: 6,
            width: "80%",
            marginBottom: 8,
          }}
        />
        {/* Location Mock */}
        <View
          style={{
            height: 18,
            backgroundColor: "#e0e0e0",
            borderRadius: 6,
            width: "50%",
            marginBottom: 10,
          }}
        />
        {/* Status Badge Mock */}
        <View
          style={{
            height: 20,
            backgroundColor: "#e0e0e0",
            borderRadius: 6,
            width: "30%",
          }}
        />
      </View>
    </Animated.View>
  );
}
