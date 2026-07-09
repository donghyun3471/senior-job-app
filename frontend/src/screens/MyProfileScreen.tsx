import { useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { useAuth } from "../context/AuthContext";
import { SafeAreaView } from "react-native-safe-area-context";

export default function MyProfileScreen({ navigation }: { navigation: any }) {
  const { user, isLoggedIn, logout: authLogout } = useAuth();

  const handleLogout = () => {
    authLogout();
    Alert.alert("알림", "로그아웃되었습니다.");
  };

  if (!isLoggedIn) {
    return (
      <SafeAreaView style={styles.centerContainer} edges={["top"]}>
        <Text style={styles.lockIcon}>🔒</Text>
        <Text style={styles.noLoginText}>
          내 정보 조회를 위해{"\n"}로그인이 필요합니다.
        </Text>
        <Text style={styles.noLoginSubText}>
          회원으로 가입하시면 나의 맞춤 일자리 관리 및{"\n"}찜하기 기능을 사용할
          수 있습니다.
        </Text>
        <TouchableOpacity
          style={styles.loginBtn}
          onPress={() => navigation.navigate("Login")}
        >
          <Text style={styles.loginBtnText}>로그인하러 가기</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>내 정보</Text>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatarText}>
            {user?.name?.slice(0, 1) ?? "👤"}
          </Text>
        </View>
        <Text style={styles.userName}>{user?.name} 님</Text>
        <Text style={styles.userId}>아이디: {user?.username}</Text>
      </View>

      <View style={styles.infoList}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>나이</Text>
          <Text style={styles.infoValue}>
            {user?.age ? `${user.age}세` : "정보 없음"}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>선호 근무지</Text>
          <Text style={styles.infoValue}>
            {user?.region ?? "설정되지 않음"}
          </Text>
        </View>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutBtnText}>로그아웃</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  header: {
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerTitle: { fontSize: 24, fontWeight: "bold", color: "#222" },
  profileCard: {
    backgroundColor: "#fff",
    paddingVertical: 30,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#1976d2",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  avatarText: { fontSize: 36, color: "#fff", fontWeight: "bold" },
  userName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#222",
    marginBottom: 6,
  },
  userId: { fontSize: 17, color: "#888" },
  infoList: {
    backgroundColor: "#fff",
    marginTop: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#e0e0e0",
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  infoLabel: { fontSize: 19, color: "#666" },
  infoValue: { fontSize: 19, color: "#222", fontWeight: "500" },
  logoutBtn: {
    margin: 20,
    borderWidth: 1.5,
    borderColor: "#d32f2f",
    backgroundColor: "#fff",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 56,
  },
  logoutBtnText: { fontSize: 19, color: "#d32f2f", fontWeight: "bold" },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#f5f5f5",
    gap: 16,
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
});
