import { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Linking,
  Alert,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { HomeStackParamList } from "../navigation/AppNavigator";
import type { Job } from "../data/jobs";
import { saveJob, deleteSavedJob, fetchJobById } from "../services/api";
import { useAuth } from "../context/AuthContext";

type Props = NativeStackScreenProps<HomeStackParamList, "Detail">;

export default function JobDetailScreen({ route, navigation }: Props) {
  const { isLoggedIn } = useAuth();
  const { job: initialJob, jobId } = route.params || {};

  const [job, setJob] = useState<Job | null>(initialJob || null);
  const [loading, setLoading] = useState<boolean>(!initialJob);
  const [isSaved, setIsSaved] = useState<boolean>(initialJob?.isSaved || false);

  useEffect(() => {
    if (!job && jobId) {
      setLoading(true);
      fetchJobById(jobId)
        .then((fetchedJob) => {
          setJob(fetchedJob);
          setIsSaved(fetchedJob.isSaved || false);
          setLoading(false);
        })
        .catch((err) => {
          console.error(err);
          Alert.alert("오류", "공고 정보를 가져오는 데 실패했습니다.");
          setLoading(false);
        });
    }
  }, [jobId]);

  const onApply = async () => {
    if (!job) return;
    const url = job.sourceUrl;
    const canOpen = await Linking.canOpenURL(url);
    if (canOpen) {
      await Linking.openURL(url);
    } else {
      Alert.alert("오류", "공고 페이지를 열 수 없습니다.");
    }
  };

  const toggleSave = async () => {
    if (!job) return;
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
                  redirectTo: "Detail",
                  redirectParams: route.params,
                });
              },
            },
          ]
        );
        return;
      }
      if (isSaved) {
        const success = await deleteSavedJob(job.id);
        if (success) {
          setIsSaved(false);
        } else {
          Alert.alert("알림", "즐겨찾기 해제에 실패했습니다.");
        }
      } else {
        const success = await saveJob(job, "senuri");
        if (success) {
          setIsSaved(true);
        } else {
          Alert.alert("알림", "즐겨찾기 등록에 실패했습니다.");
        }
      }
    } catch (e) {
      Alert.alert("알림", "즐겨찾기 상태 변경 중 오류가 발생했습니다.");
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1976d2" />
        <Text style={styles.loadingText}>공고 정보를 불러오는 중입니다...</Text>
      </View>
    );
  }

  if (!job) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>공고 정보를 찾을 수 없습니다.</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>뒤로가기</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }}>
        <Text style={styles.title}>{job.title}</Text>
        <Text style={styles.location}>📍 {job.location}</Text>
        <View style={styles.infoBox}>
          <Row label="고용형태" value={job.empType || "계약직"} />
          <Row label="접수상태" value={job.pay} />
          <Row label="접수방법" value={job.workDays} />
          <Row label="나이" value={job.ageLimit} />
        </View>
        <Text style={styles.desc}>{job.description}</Text>
      </ScrollView>

      {/* 하단 바에 찜하기와 상세 페이지 보기 버튼 배치 */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[styles.saveBtn, isSaved && styles.saveBtnActive]}
          onPress={toggleSave}
        >
          <Text style={[styles.saveBtnText, isSaved && styles.saveBtnTextActive]}>
            {isSaved ? "❤️ 찜함" : "🤍 찜하기"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.applyBtn} onPress={onApply}>
          <Text style={styles.applyText}>채용 정보 보기</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: "#fff" },
  container: { flex: 1, padding: 20 },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 12, color: "#222" },
  location: { fontSize: 19, color: "#666", marginBottom: 20 },
  infoBox: { borderTopWidth: 1, borderTopColor: "#eee", paddingTop: 8 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
  },
  rowLabel: { fontSize: 20, color: "#666" },
  rowValue: { fontSize: 20, color: "#222", fontWeight: "600" },
  desc: { fontSize: 19, color: "#444", lineHeight: 29, marginTop: 20 },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
    gap: 12,
  },
  saveBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: "#e0e0e0",
    backgroundColor: "#f9f9f9",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 56,
  },
  saveBtnActive: {
    borderColor: "#ffcdd2",
    backgroundColor: "#ffebee",
  },
  saveBtnText: { fontSize: 19, fontWeight: "bold", color: "#666" },
  saveBtnTextActive: { color: "#d32f2f" },
  applyBtn: {
    flex: 2,
    backgroundColor: "#1976d2",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 56,
  },
  applyText: { fontSize: 19, fontWeight: "bold", color: "#fff" },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 20,
    color: "#666",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
  },
  errorText: {
    fontSize: 20,
    color: "#d32f2f",
    marginBottom: 20,
    textAlign: "center",
  },
  backBtn: {
    backgroundColor: "#1976d2",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  backBtnText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});
