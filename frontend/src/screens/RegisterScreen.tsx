import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { register, login } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function RegisterScreen({ navigation, route }: { navigation: any; route: any }) {
  const { login: authLogin } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [region, setRegion] = useState("");
  const [loading, setLoading] = useState(false);
  const [securePassword, setSecurePassword] = useState(true);

  const redirectTo = route.params?.redirectTo;
  const redirectParams = route.params?.redirectParams;

  const handleRegister = async () => {
    if (username.trim().length < 4) {
      Alert.alert("알림", "아이디는 최소 4자 이상 입력해주세요.");
      return;
    }
    if (password.trim().length < 8) {
      Alert.alert("알림", "비밀번호는 최소 8자 이상 입력해주세요.");
      return;
    }
    if (!name.trim()) {
      Alert.alert("알림", "이름을 입력해주세요.");
      return;
    }

    setLoading(true);
    try {
      // 1) 회원가입 요청
      await register({
        username: username.trim(),
        password: password.trim(),
        name: name.trim(),
        age: age ? parseInt(age.trim(), 10) : undefined,
        region: region.trim() || undefined,
      });

      // 2) 회원가입 성공 시 자동 로그인 시도
      const loginData = await login(username.trim(), password.trim());
      await authLogin(loginData.access_token, loginData.user);
      setLoading(false);

      navigation.navigate("Tabs", { screen: "홈" });
    } catch (e: any) {
      setLoading(false);
      Alert.alert("오류", e.message ?? "회원가입에 실패했습니다.");
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 24 }}>
      <Text style={styles.title}>회원가입</Text>
      <Text style={styles.subtitle}>간편하게 가입하고 일자리를 찾아보세요</Text>

      <View style={styles.form}>
        <Text style={styles.label}>아이디 *</Text>
        <TextInput
          style={styles.input}
          placeholder="4자 이상의 영문/숫자를 입력하세요"
          placeholderTextColor="#999"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />

        <Text style={styles.label}>비밀번호 *</Text>
        <View style={styles.passwordRow}>
          <TextInput
            style={styles.passwordInput}
            placeholder="8자 이상의 비밀번호를 입력하세요"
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

        <Text style={styles.label}>이름 *</Text>
        <TextInput
          style={styles.input}
          placeholder="이름을 입력하세요"
          placeholderTextColor="#999"
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>나이 (선택)</Text>
        <TextInput
          style={styles.input}
          placeholder="예: 65 (숫자만 입력)"
          placeholderTextColor="#999"
          keyboardType="numeric"
          value={age}
          onChangeText={setAge}
        />

        <Text style={styles.label}>선호 지역 (선택)</Text>
        <TextInput
          style={styles.input}
          placeholder="예: 서울 강남구, 경기 성남시"
          placeholderTextColor="#999"
          value={region}
          onChangeText={setRegion}
        />

        {loading ? (
          <ActivityIndicator size="large" color="#1976d2" style={styles.loader} />
        ) : (
          <TouchableOpacity style={styles.registerBtn} onPress={handleRegister}>
            <Text style={styles.registerText}>동의하고 가입하기</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  title: { fontSize: 30, fontWeight: "bold", color: "#1976d2", textAlign: "center", marginTop: 20, marginBottom: 8 },
  subtitle: { fontSize: 17, color: "#666", textAlign: "center", marginBottom: 30 },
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
  registerBtn: {
    backgroundColor: "#1976d2",
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    minHeight: 56,
  },
  registerText: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  loader: { marginTop: 16 },
});
