import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { login } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function LoginScreen({ navigation, route }: { navigation: any; route: any }) {
  const { login: authLogin } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [securePassword, setSecurePassword] = useState(true);

  // Redirect to a specific screen after successful login if passed in params
  const redirectTo = route.params?.redirectTo;
  const redirectParams = route.params?.redirectParams;

  const handleLogin = async () => {
    if (!username.trim()) {
      Alert.alert("알림", "아이디를 입력해주세요.");
      return;
    }
    if (!password.trim()) {
      Alert.alert("알림", "비밀번호를 입력해주세요.");
      return;
    }

    setLoading(true);
    try {
      const data = await login(username.trim(), password.trim());
      await authLogin(data.access_token, data.user);
      setLoading(false);
      navigation.navigate("Tabs", { screen: "홈" });
    } catch (e: any) {
      setLoading(false);
      Alert.alert("오류", e.message ?? "로그인에 실패했습니다.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>시니어 일자리 포털</Text>
      <Text style={styles.subtitle}>로그인하여 맞춤 공고를 확인하세요</Text>

      <View style={styles.form}>
        <Text style={styles.label}>아이디</Text>
        <TextInput
          style={styles.input}
          placeholder="아이디를 입력하세요"
          placeholderTextColor="#999"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />

        <Text style={styles.label}>비밀번호</Text>
        <View style={styles.passwordRow}>
          <TextInput
            style={styles.passwordInput}
            placeholder="비밀번호를 입력하세요"
            placeholderTextColor="#999"
            secureTextEntry={securePassword}
            value={password}
            onChangeText={setPassword}
            autoCapitalize="none"
          />
          <TouchableOpacity
            style={styles.toggleBtn}
            onPress={() => setSecurePassword(!securePassword)}
          >
            <Text style={styles.toggleText}>{securePassword ? "👁️ 보기" : "🕶️ 숨기기"}</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#1976d2" style={styles.loader} />
        ) : (
          <TouchableOpacity style={styles.loginBtn} onPress={handleLogin}>
            <Text style={styles.loginText}>로그인</Text>
          </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity
        style={styles.registerLink}
        onPress={() => navigation.navigate("Register", { redirectTo, redirectParams })}
      >
        <Text style={styles.registerLinkText}>처음이신가요? 회원가입하기</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 24, justifyContent: "center" },
  title: { fontSize: 32, fontWeight: "bold", color: "#1976d2", textAlign: "center", marginBottom: 8 },
  subtitle: { fontSize: 18, color: "#666", textAlign: "center", marginBottom: 40 },
  form: { gap: 16 },
  label: { fontSize: 18, fontWeight: "600", color: "#444" },
  input: {
    borderWidth: 1.5,
    borderColor: "#ccc",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 19,
    color: "#222",
    backgroundColor: "#fafafa",
  },
  passwordRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#ccc",
    borderRadius: 12,
    backgroundColor: "#fafafa",
    paddingRight: 10,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 19,
    color: "#222",
  },
  toggleBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    minWidth: 80,
    minHeight: 48,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#1976d2",
    borderRadius: 8,
    backgroundColor: "#fff",
  },
  toggleText: {
    fontSize: 15,
    color: "#1976d2",
    fontWeight: "bold",
  },
  loginBtn: {
    backgroundColor: "#1976d2",
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 16,
    minHeight: 56,
  },
  loginText: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  loader: { marginTop: 16 },
  registerLink: { marginTop: 28, alignItems: "center", padding: 8 },
  registerLinkText: { fontSize: 18, color: "#1976d2", fontWeight: "500", textDecorationLine: "underline" },
});
