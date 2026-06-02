import {
  View,
  Text,
  TouchableOpacity,
  Linking,
  Alert,
  StyleSheet,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/AppNavigator";
import { JOBS } from "../data/jobs";

type Props = NativeStackScreenProps<RootStackParamList, "Detail">;

export default function DetailScreen({ route }: Props) {
  const { jobId } = route.params;
  const job = JOBS.find((j) => j.id === jobId);

  if (!job) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>공고를 찾을 수 없습니다.</Text>
      </View>
    );
  }

  const onApply = async () => {
    const url = job.sourceUrl;
    const canOpen = await Linking.canOpenURL(url);
    if (canOpen) {
      await Linking.openURL(url);
    } else {
      Alert.alert("오류", "공고 페이지를 열 수 없습니다.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{job.title}</Text>
      <Text style={styles.location}>📍 {job.location}</Text>

      <View style={styles.infoBox}>
        <Row label="급여" value={job.pay} />
        <Row label="근무" value={job.workDays} />
        <Row label="나이" value={job.ageLimit} />
      </View>

      <Text style={styles.desc}>{job.description}</Text>

      <TouchableOpacity style={styles.applyBtn} onPress={onApply}>
        <Text style={styles.applyText}>공고 사이트에 지원하기</Text>
      </TouchableOpacity>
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
  container: { flex: 1, backgroundColor: "#fff", padding: 20 },
  title: { fontSize: 26, fontWeight: "bold", marginBottom: 10, color: "#222" },
  location: { fontSize: 17, color: "#666", marginBottom: 20 },
  infoBox: { borderTopWidth: 1, borderTopColor: "#eee", paddingTop: 8 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
  },
  rowLabel: { fontSize: 18, color: "#666" },
  rowValue: { fontSize: 18, color: "#222", fontWeight: "500" },
  desc: { fontSize: 17, color: "#444", lineHeight: 26, marginTop: 16 },
  applyBtn: {
    marginTop: 28,
    backgroundColor: "#1976d2",
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: "center",
  },
  applyText: { fontSize: 20, fontWeight: "bold", color: "#fff" },
});
