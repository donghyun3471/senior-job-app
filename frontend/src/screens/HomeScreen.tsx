import { useState, useEffect } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/AppNavigator';
import type { Job } from '../data/jobs';
import { SIDO_LIST, SIGUNGU_MAP } from '../data/jobs';
import { fetchJobs } from '../services/api';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export default function HomeScreen({ navigation }: Props) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [keyword, setKeyword] = useState('');
  const [sido, setSido] = useState('전체');
  const [sigungu, setSigungu] = useState('전체');

  useEffect(() => {
    fetchJobs()
      .then((data) => setJobs(data))
      .catch(() => setError('공고를 불러오지 못했어요. 잠시 후 다시 시도해주세요.'))
      .finally(() => setLoading(false));
  }, []);

  const sigunguList = sido === '전체' ? [] : SIGUNGU_MAP[sido] ?? ['전체'];

  const filtered = jobs.filter((job) => {
    const matchSido = sido === '전체' || job.sido === sido;
    const matchSigungu = sigungu === '전체' || job.sigungu === sigungu;
    const matchKeyword =
      keyword.trim() === '' ||
      job.title.includes(keyword.trim()) ||
      job.location.includes(keyword.trim());
    return matchSido && matchSigungu && matchKeyword;
  });

  const onSelectSido = (s: string) => {
    setSido(s);
    setSigungu('전체');
  };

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
      <View style={styles.header}>
        <TextInput
          style={styles.search}
          placeholder="직종이나 지역을 검색하세요"
          placeholderTextColor="#999"
          value={keyword}
          onChangeText={setKeyword}
        />

        <Text style={styles.label}>지역 선택</Text>
        <View style={styles.grid}>
          {SIDO_LIST.map((s) => (
            <TouchableOpacity
              key={s}
              style={[styles.cell, sido === s && styles.cellActive]}
              onPress={() => onSelectSido(s)}
            >
              <Text style={[styles.cellText, sido === s && styles.cellTextActive]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {sigunguList.length > 0 && (
          <View style={styles.grid}>
            {sigunguList.map((g) => (
              <TouchableOpacity
                key={g}
                style={[styles.cellSub, sigungu === g && styles.cellSubActive]}
                onPress={() => setSigungu(g)}
              >
                <Text style={[styles.cellSubText, sigungu === g && styles.cellSubTextActive]}>{g}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>조건에 맞는 공고가 없어요.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('Detail', { job: item })}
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
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, backgroundColor: '#f5f5f5' },
  centerText: { fontSize: 17, color: '#666' },
  header: { backgroundColor: '#fff', padding: 16, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  search: { fontSize: 18, backgroundColor: '#f0f0f0', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 14, color: '#222' },
  label: { fontSize: 15, color: '#888', marginTop: 14, marginBottom: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  cell: { width: '22.5%', paddingVertical: 12, borderRadius: 10, backgroundColor: '#f0f0f0', alignItems: 'center' },
  cellActive: { backgroundColor: '#1976d2' },
  cellText: { fontSize: 16, color: '#555' },
  cellTextActive: { color: '#fff', fontWeight: '500' },
  cellSub: { width: '22.5%', paddingVertical: 10, borderRadius: 10, backgroundColor: '#fff', borderWidth: 1, borderColor: '#1976d2', alignItems: 'center' },
  cellSubActive: { backgroundColor: '#e3f0fb' },
  cellSubText: { fontSize: 15, color: '#1976d2' },
  cellSubTextActive: { color: '#1565c0', fontWeight: '500' },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 20, marginBottom: 14, borderWidth: 1, borderColor: '#e0e0e0' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 8, color: '#222' },
  location: { fontSize: 17, color: '#666', marginBottom: 12 },
  payBadge: { alignSelf: 'flex-start', backgroundColor: '#e6f4ea', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8 },
  payText: { fontSize: 17, color: '#1b7e3c', fontWeight: '500' },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 18, color: '#999' },
});