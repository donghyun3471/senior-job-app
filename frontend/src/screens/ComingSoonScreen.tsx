import { View, Text, StyleSheet } from "react-native";

export default function ComingSoonScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>🚧</Text>
      <Text style={styles.text}>준비 중인 기능이에요</Text>
      <Text style={styles.sub}>곧 만나요!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    gap: 8,
  },
  icon: { fontSize: 48 },
  text: { fontSize: 20, fontWeight: "bold", color: "#444" },
  sub: { fontSize: 16, color: "#999" },
});
