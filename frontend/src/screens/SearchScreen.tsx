import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { SearchStackParamList } from "../navigation/AppNavigator";
import { SIDO_LIST, SIGUNGU_MAP } from "../data/jobs";
import { SafeAreaView } from "react-native-safe-area-context";

type Props = NativeStackScreenProps<SearchStackParamList, "Search">;

export default function SearchScreen({ navigation }: Props) {
  const [keyword, setKeyword] = useState("");
  const [sido, setSido] = useState("전체");
  const [showAllRegions, setShowAllRegions] = useState(false);

  const sigunguList = sido === "전체" ? [] : (SIGUNGU_MAP[sido] ?? ["전체"]);

  const onSearch = () => {
    if (keyword.trim() === "") return;
    navigation.navigate("JobList", { keyword: keyword.trim() });
  };

  return (
    <SafeAreaView style={styles.wrapper} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>공고 검색</Text>
      </View>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ padding: 16 }}
      >
        {/* 검색창 */}
        <View style={styles.searchRow}>
          <TextInput
            style={styles.search}
            placeholder="직종이나 지역을 입력하세요"
            placeholderTextColor="#999"
            value={keyword}
            onChangeText={setKeyword}
            onSubmitEditing={onSearch}
            returnKeyType="search"
          />
          <TouchableOpacity style={styles.searchBtn} onPress={onSearch}>
            <Text style={styles.searchBtnText}>검색</Text>
          </TouchableOpacity>
        </View>

        {/* 지역 선택 */}
        <Text style={styles.label}>지역으로 찾기</Text>
        <View style={styles.grid}>
          {(showAllRegions ? SIDO_LIST : SIDO_LIST.slice(0, 4)).map((s) => (
            <TouchableOpacity
              key={s}
              style={[styles.cell, sido === s && styles.cellActive]}
              onPress={() => {
                if (s === "전체") {
                  navigation.navigate("JobList", {});
                } else {
                  setSido(sido === s ? "전체" : s);
                }
              }}
            >
              <Text
                style={[styles.cellText, sido === s && styles.cellTextActive]}
              >
                {s}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity
          style={styles.moreButton}
          onPress={() => setShowAllRegions(!showAllRegions)}
        >
          <Text style={styles.moreText}>
            {showAllRegions ? "접기 ▲" : "더보기 ▼"}
          </Text>
        </TouchableOpacity>

        {sigunguList.length > 0 && (
          <View style={styles.grid}>
            {sigunguList.map((g) => (
              <TouchableOpacity
                key={g}
                style={styles.cellSub}
                onPress={() =>
                  navigation.navigate("JobList", { sido, sigungu: g })
                }
              >
                <Text style={styles.cellSubText}>{g}</Text>
              </TouchableOpacity>
            ))}
          </View>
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
  searchRow: { flexDirection: "row", gap: 8 },
  search: {
    flex: 1,
    fontSize: 18,
    backgroundColor: "#f0f0f0",
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: "#222",
  },
  searchBtn: {
    backgroundColor: "#1976d2",
    borderRadius: 10,
    paddingHorizontal: 20,
    justifyContent: "center",
  },
  searchBtnText: { color: "#fff", fontSize: 17, fontWeight: "bold" },
  label: { fontSize: 16, color: "#888", marginTop: 24, marginBottom: 8 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  cell: {
    width: "22.5%",
    paddingVertical: 11,
    borderRadius: 8,
    backgroundColor: "#f0f0f0",
    alignItems: "center",
  },
  cellActive: { backgroundColor: "#1976d2" },
  cellText: { fontSize: 15, color: "#555" },
  cellTextActive: { color: "#fff", fontWeight: "500" },
  moreButton: { alignItems: "center", paddingVertical: 8, marginTop: 4 },
  moreText: { fontSize: 14, color: "#1976d2", fontWeight: "500" },
  cellSub: {
    width: "22.5%",
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#1976d2",
    alignItems: "center",
  },
  cellSubText: { fontSize: 15, color: "#1976d2" },
});
