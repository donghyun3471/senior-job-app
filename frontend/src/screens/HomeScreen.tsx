import { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { HomeStackParamList } from "../navigation/AppNavigator";
import type { Job } from "../data/jobs";
import { JOB_CATEGORIES } from "../data/categories";
import { fetchJobs } from "../services/api";
import { SafeAreaView } from "react-native-safe-area-context";

type Props = NativeStackScreenProps<HomeStackParamList, "Home">;

export default function HomeScreen({ navigation }: Props) {
  const [recent, setRecent] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchJobs({ pageNo: 1, numOfRows: 5 })
      .then((res) => setRecent(res.items)) // 앞 5개만 미리보기
      .catch((err) => {
        console.log("[DEBUG] fetchJobs error:", err);
        setRecent([]);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <SafeAreaView style={styles.wrapper} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>시니어 채용</Text>
      </View>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ padding: 16 }}
      >
        {/* 환영 문구 */}
        <Text style={styles.welcome}>어떤 일을 찾으세요?</Text>
        <Text style={styles.welcomeSub}>직종을 골라보세요</Text>

        {/* 직종 카테고리 */}
        <Text style={styles.label}>직종</Text>
        <View style={styles.categoryGrid}>
          {JOB_CATEGORIES.map((c) => (
            <TouchableOpacity
              key={c.id}
              style={styles.categoryItem}
              onPress={() => navigation.navigate("JobList", { category: c.id })}
            >
              <Text style={styles.categoryIcon}>{c.icon}</Text>
              <Text style={styles.categoryLabel}>{c.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* 최근 공고 미리보기 */}
        <View style={styles.recentHeader}>
          <Text style={styles.label}>최근 공고</Text>
          <TouchableOpacity onPress={() => navigation.navigate("JobList", {})}>
            <Text style={styles.moreLink}>전체보기 ›</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#1976d2"
            style={{ marginTop: 20 }}
          />
        ) : recent.length === 0 ? (
          <Text style={styles.emptyText}>공고를 불러오지 못했어요.</Text>
        ) : (
          recent.map((item, index) => (
            <TouchableOpacity
              key={`${item.id}-${index}`}
              style={styles.card}
              onPress={() => navigation.navigate("Detail", { job: item })}
            >
              <Text style={styles.title} numberOfLines={2}>
                {item.title}
              </Text>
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
                      styles.payBadge,
                      item.pay.includes("마감") && styles.payBadgeClosed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.payText,
                        item.pay.includes("마감") && styles.payTextClosed,
                      ]}
                    >
                      {item.pay}
                    </Text>
                  </View>
                ) : null}
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: "#fff" },
  header: {
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerTitle: { fontSize: 24, fontWeight: "bold", color: "#222" },
  container: { flex: 1, backgroundColor: "#fff" },
  welcome: { fontSize: 26, fontWeight: "bold", color: "#222", marginTop: 8 },
  welcomeSub: { fontSize: 16, color: "#888", marginTop: 6 },
  label: { fontSize: 16, color: "#888", marginTop: 24, marginBottom: 8 },
  categoryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  categoryItem: {
    width: "31%",
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: "#f5f7fa",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  categoryIcon: { fontSize: 30, marginBottom: 6 },
  categoryLabel: { fontSize: 14, color: "#555" },
  recentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  moreLink: {
    fontSize: 15,
    color: "#1976d2",
    fontWeight: "500",
    marginBottom: 8,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  title: { fontSize: 19, fontWeight: "bold", marginBottom: 6, color: "#222" },
  location: { fontSize: 16, color: "#666", marginBottom: 10 },
  payBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#e6f4ea",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
  },
  payBadgeClosed: {
    backgroundColor: "#ffebee",
  },
  payText: { fontSize: 15, color: "#1b7e3c", fontWeight: "500" },
  payTextClosed: {
    color: "#d32f2f",
  },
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
    borderRadius: 8,
  },
  empText: { fontSize: 15, color: "#1976d2", fontWeight: "500" },
  emptyText: { fontSize: 16, color: "#999", marginTop: 16 },
});
