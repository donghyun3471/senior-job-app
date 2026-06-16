import { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/AppNavigator";
import type { Job } from "../data/jobs";
import { JOB_CATEGORIES, matchCategory } from "../data/categories";
import { fetchJobs } from "../services/api";

type Props = NativeStackScreenProps<RootStackParamList, "JobList">;

export default function JobListScreen({ route, navigation }: Props) {
  const { category, sido, sigungu, keyword } = route.params;

  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const loadJobs = () => {
    setError("");
    return fetchJobs()
      .then((data) => setJobs(data))
      .catch(() =>
        setError("공고를 불러오지 못했어요. 잠시 후 다시 시도해주세요."),
      );
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadJobs().finally(() => setRefreshing(false));
  };

  useEffect(() => {
    loadJobs().finally(() => setLoading(false));
  }, []);

  const filtered = jobs.filter((job) => {
    const matchSido = !sido || sido === "전체" || job.sido === sido;
    const matchSigungu =
      !sigungu || sigungu === "전체" || job.sigungu === sigungu;
    const matchKey =
      !keyword || job.title.includes(keyword) || job.location.includes(keyword);
    const matchCat = !category || matchCategory(job.title, category);
    return matchSido && matchSigungu && matchKey && matchCat;
  });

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

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1976d2" />
        <Text style={styles.centerText}>공고를 불러오는 중...</Text>
      </View>
    );
  }
  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.centerText}>{error}</Text>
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
        <Text style={styles.countText}>{filtered.length}건</Text>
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
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>조건에 맞는 공고가 없어요.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate("Detail", { job: item })}
          >
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.location}>📍 {item.location}</Text>
            <View style={styles.payBadge}>
              <Text style={styles.payText}>{item.pay}</Text>
            </View>
          </TouchableOpacity>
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
  centerText: { fontSize: 17, color: "#666" },
  conditionBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  conditionText: { fontSize: 16, color: "#1976d2", fontWeight: "500", flex: 1 },
  countText: { fontSize: 15, color: "#888" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 8, color: "#222" },
  location: { fontSize: 17, color: "#666", marginBottom: 12 },
  payBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#e6f4ea",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  payText: { fontSize: 17, color: "#1b7e3c", fontWeight: "500" },
  empty: { alignItems: "center", paddingVertical: 60 },
  emptyText: { fontSize: 18, color: "#999" },
});
