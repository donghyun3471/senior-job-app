import { useState, useEffect, useCallback } from "react";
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
import { JOB_CATEGORIES, matchCategory } from "../data/categories";
import { fetchJobs, saveJob, deleteSavedJob } from "../services/api";
import { useAuth } from "../context/AuthContext";

type Props = NativeStackScreenProps<HomeStackParamList, "JobList">;

export default function JobListScreen({ route, navigation }: Props) {
  const { category, sido, sigungu, keyword } = route.params;
  const { isLoggedIn } = useAuth();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalCount, setTotalCount] = useState(0);

  // 첫 페이지 로드
  const loadInitialJobs = () => {
    setError("");
    return fetchJobs({
      pageNo: 1,
      numOfRows: 20,
      keyword,
      sido,
      sigungu,
    })
      .then((data) => {
        setJobs(data.items);
        setTotalCount(data.totalCount);
        setPage(1);
        setHasMore(data.items.length < data.totalCount);
      })
      .catch(() => {
        setError("공고를 불러오지 못했어요. 잠시 후 다시 시도해주세요.");
      });
  };

  // 다음 페이지 추가 로드 (무한 스크롤)
  const loadMoreJobs = () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);

    const nextPage = page + 1;
    fetchJobs({
      pageNo: nextPage,
      numOfRows: 20,
      keyword,
      sido,
      sigungu,
    })
      .then((data) => {
        setJobs((prev) => [...prev, ...data.items]);
        setPage(nextPage);
        setHasMore((jobs.length + data.items.length) < data.totalCount);
      })
      .catch(() => {
        // 더 가져오기 실패 시 조용히 넘어가거나 에러 처리
      })
      .finally(() => {
        setLoadingMore(false);
      });
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadInitialJobs().finally(() => setRefreshing(false));
  };

  // 즐겨찾기 토글 기능
  const toggleSaveJob = async (job: Job) => {
    try {
      if (!isLoggedIn) {
        Alert.alert(
          "로그인 필요",
          "즐겨찾기를 사용하려면 로그인이 필요합니다.\n로그인 화면으로 이동하시겠습니까?",
          [
            { text: "취소", style: "cancel" },
            {
              text: "로그인",
              onPress: () => {
                (navigation as any).navigate("Login", {
                  redirectTo: "JobList",
                  redirectParams: route.params,
                });
              },
            },
          ]
        );
        return;
      }
      if (job.isSaved) {
        const success = await deleteSavedJob(job.id);
        if (success) {
          setJobs((prev) =>
            prev.map((j) => (j.id === job.id ? { ...j, isSaved: false } : j))
          );
        }
      } else {
        const success = await saveJob(job, "senuri");
        if (success) {
          setJobs((prev) =>
            prev.map((j) => (j.id === job.id ? { ...j, isSaved: true } : j))
          );
        }
      }
    } catch (e) {
      Alert.alert("알림", "즐겨찾기 상태 변경에 실패했습니다.");
    }
  };

  useEffect(() => {
    // 화면에 포커스될 때마다(즐겨찾기 화면 다녀온 후 포함) 목록 상태 재동기화
    const unsubscribe = navigation.addListener("focus", () => {
      loadInitialJobs().finally(() => setLoading(false));
    });
    return unsubscribe;
  }, [navigation, keyword, sido, sigungu]);

  // 카테고리 필터링 (클라이언트에서 수행)
  const filtered = category
    ? jobs.filter((job) => matchCategory(job.title, category))
    : jobs;

  // 상단 조건 표시 텍스트
  const catLabel = category
    ? JOB_CATEGORIES.find((c) => c.id === category)?.label
    : null;
  const regionLabel =
    sido && sido !== "전체"
      ? `${sido}${sigungu && sigungu !== "전체" ? " " + sigungu : ""}`
      : null;
  const conditions = [
    catLabel && `직종: ${catLabel}`,
    regionLabel && `지역: ${regionLabel}`,
    keyword && `검색: ${keyword}`,
  ].filter(Boolean);

  if (loading && page === 1) {
    return (
      <View style={styles.container}>
        <View style={styles.conditionBar}>
          <Text style={styles.conditionText}>
            {conditions.length > 0 ? conditions.join("  ·  ") : "전체 공고"}
          </Text>
          <Text style={styles.countText}>불러오는 중...</Text>
        </View>
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </ScrollView>
      </View>
    );
  }
  if (error && jobs.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.centerText}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={onRefresh}>
          <Text style={styles.retryText}>다시 시도</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* 현재 조건 */}
      <View style={styles.conditionBar}>
        <Text style={styles.conditionText}>
          {conditions.length > 0 ? conditions.join("  ·  ") : "전체 공고"}
        </Text>
        <Text style={styles.countText}>{totalCount}건</Text>
      </View>

      <FlatList
        data={filtered}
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
        onEndReached={loadMoreJobs}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.loadingMore}>
              <ActivityIndicator size="small" color="#1976d2" />
              <Text style={styles.loadingMoreText}>추가 공고 불러오는 중...</Text>
            </View>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              {regionLabel 
                ? `📍 ${regionLabel} 지역에\n등록된 채용공고가 없습니다.` 
                : "조건에 맞는 채용공고가 없습니다."}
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
                  <View style={[
                    styles.payBadge,
                    item.pay.includes("마감") && styles.payBadgeClosed
                  ]}>
                    <Text style={[
                      styles.payText,
                      item.pay.includes("마감") && styles.payTextClosed
                    ]}>
                      {item.pay}
                    </Text>
                  </View>
                ) : null}
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.saveBtn}
              onPress={() => toggleSaveJob(item)}
            >
              <Text style={styles.saveBtnText}>{item.isSaved ? "❤️" : "🤍"}</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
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
  conditionBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  conditionText: { fontSize: 18, color: "#1976d2", fontWeight: "600", flex: 1 },
  countText: { fontSize: 17, color: "#666" },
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
  title: { fontSize: 23, fontWeight: "bold", marginBottom: 8, color: "#222" },
  location: { fontSize: 18, color: "#666", marginBottom: 12 },
  payBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#e6f4ea",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 6,
  },
  payBadgeClosed: {
    backgroundColor: "#ffebee",
  },
  payText: { fontSize: 16, color: "#1b7e3c", fontWeight: "500" },
  payTextClosed: {
    color: "#d32f2f",
  },
  saveBtn: {
    padding: 12,
    justifyContent: "center",
    alignItems: "center",
    minWidth: 48,
    minHeight: 48,
  },
  saveBtnText: { fontSize: 30 },
  loadingMore: {
    paddingVertical: 20,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  loadingMoreText: { fontSize: 16, color: "#666" },
  empty: { alignItems: "center", paddingVertical: 100, paddingHorizontal: 20 },
  emptyText: { fontSize: 20, color: "#666", textAlign: "center", lineHeight: 28 },
  badgeRow: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  empBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#e3f2fd",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 6,
  },
  empText: { fontSize: 16, color: "#1976d2", fontWeight: "500" },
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
      ])
    ).start();
  }, [animatedValue]);

  return (
    <Animated.View style={[styles.card, { opacity: animatedValue, borderColor: "#e0e0e0" }]}>
      <View style={{ flex: 1, gap: 12 }}>
        {/* Title Mock */}
        <View style={{ height: 26, backgroundColor: "#e0e0e0", borderRadius: 6, width: "80%", marginBottom: 8 }} />
        {/* Location Mock */}
        <View style={{ height: 20, backgroundColor: "#e0e0e0", borderRadius: 6, width: "50%", marginBottom: 12 }} />
        {/* Pay Badge Mock */}
        <View style={{ height: 24, backgroundColor: "#e0e0e0", borderRadius: 6, width: "30%" }} />
      </View>
    </Animated.View>
  );
}
