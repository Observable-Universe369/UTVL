import React, { useMemo, useState } from 'react';
import {
ActivityIndicator,
FlatList,
Pressable,
SafeAreaView,
StyleSheet,
Text,
TextInput,
View,
} from 'react-native';
import { useRouter } from 'expo-router';

type RankingType = 'creators' | 'users';
type RankingPeriod = 'global' | 'country' | 'monthly' | 'all-time';

const PERIODS: { label: string; value: RankingPeriod }[] = [
{ label: 'Global', value: 'global' },
{ label: 'Country', value: 'country' },
{ label: 'Monthly', value: 'monthly' },
{ label: 'All-time', value: 'all-time' },
];

export default function WorldDashboardScreen() {
const router = useRouter();

const [rankingType, setRankingType] =
useState<RankingType>('creators');
const [period, setPeriod] =
useState<RankingPeriod>('global');
const [search, setSearch] = useState('');
const [country, setCountry] = useState('IN');

// Live ranking data will be connected through rankingService.
const [loading] = useState(false);

const rankings = useMemo(() => {
return [];
}, [rankingType, period, country, search]);

const openLeaderboard = (type: RankingType) => {
router.push(
type === 'creators'
? '/world/creators'
: '/world/users'
);
};

const renderRanking = ({ item }: { item: any }) => (
<Pressable
style={styles.rankingCard}
onPress={() =>
router.push("/world/${item.username}" as any)
}
>
<Text style={styles.rank}>#{item.rank}</Text>

  <View style={styles.identity}>
    <Text style={styles.name}>{item.displayName}</Text>
    <Text style={styles.username}>
      {item.countryFlag} @{item.username}
    </Text>
    <Text style={styles.userId}>
      UT-VL ID: {item.utvlId}
    </Text>
  </View>

  <View style={styles.scoreContainer}>
    <Text style={styles.score}>{item.score}</Text>
    <Text style={styles.movement}>
      {item.movementLabel}
    </Text>
  </View>
</Pressable>

);

return (
<SafeAreaView style={styles.container}>
<FlatList
data={rankings}
keyExtractor={(item: any) => item.userId}
renderItem={renderRanking}
contentContainerStyle={styles.content}
ListHeaderComponent={
<View>
<View style={styles.header}>
<View>
<Text style={styles.brand}>UT-VL</Text>
<Text style={styles.subtitle}>
WORLD RANKINGS
</Text>
</View>

          <View style={styles.liveIndicator}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>

        <Text style={styles.heading}>
          Global Rankings
        </Text>

        <Text style={styles.description}>
          Discover the people contributing to knowledge
          and learning across the world.
        </Text>

        <View style={styles.statistics}>
          <Pressable
            style={styles.statCard}
            onPress={() => openLeaderboard('creators')}
          >
            <Text style={styles.statLabel}>CREATORS</Text>
            <Text style={styles.statValue}>—</Text>
            <Text style={styles.statFooter}>
              View creator rankings →
            </Text>
          </Pressable>

          <Pressable
            style={styles.statCard}
            onPress={() => openLeaderboard('users')}
          >
            <Text style={styles.statLabel}>LEARNERS</Text>
            <Text style={styles.statValue}>—</Text>
            <Text style={styles.statFooter}>
              View user rankings →
            </Text>
          </Pressable>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Leaderboards
          </Text>
        </View>

        <View style={styles.typeSelector}>
          {(['creators', 'users'] as RankingType[]).map(
            (type) => (
              <Pressable
                key={type}
                onPress={() => setRankingType(type)}
                style={[
                  styles.typeButton,
                  rankingType === type &&
                    styles.typeButtonActive,
                ]}
              >
                <Text
                  style={[
                    styles.typeText,
                    rankingType === type &&
                      styles.typeTextActive,
                  ]}
                >
                  {type === 'creators'
                    ? 'Creators'
                    : 'Users'}
                </Text>
              </Pressable>
            )
          )}
        </View>

        <View style={styles.periodSelector}>
          {PERIODS.map((item) => (
            <Pressable
              key={item.value}
              onPress={() => setPeriod(item.value)}
              style={[
                styles.periodButton,
                period === item.value &&
                  styles.periodButtonActive,
              ]}
            >
              <Text
                style={[
                  styles.periodText,
                  period === item.value &&
                    styles.periodTextActive,
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {period === 'country' && (
          <Pressable
            style={styles.countrySelector}
            onPress={() => {
              // Connect country picker in the next stage.
            }}
          >
            <Text style={styles.countryText}>
              🇮🇳 India · Change country
            </Text>
          </Pressable>
        )}

        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search name or UT-VL ID..."
          placeholderTextColor="#666666"
          style={styles.search}
          autoCapitalize="none"
          returnKeyType="search"
        />

        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>
            {rankingType === 'creators'
              ? 'Creator Rankings'
              : 'User Rankings'}
          </Text>
          <Text style={styles.listSubtitle}>
            {period === 'global'
              ? 'Worldwide'
              : period === 'country'
                ? 'Country rankings'
                : period === 'monthly'
                  ? 'Current month'
                  : 'Lifetime'}
          </Text>
        </View>
      </View>
    }
    ListEmptyComponent={
      loading ? (
        <ActivityIndicator
          color="#FFFFFF"
          style={styles.loader}
        />
      ) : (
        <View style={styles.emptyState}>
          <ActivityIndicator
            color="#777777"
            size="small"
          />
          <Text style={styles.emptyTitle}>
            Ranking data not connected
          </Text>
          <Text style={styles.emptyDescription}>
            Verified participant rankings will appear
            when the ranking service is connected.
          </Text>
        </View>
      )
    }
  />
</SafeAreaView>

);
}

const styles = StyleSheet.create({
container: {
flex: 1,
backgroundColor: '#000000',
},
content: {
paddingHorizontal: 20,
paddingTop: 20,
paddingBottom: 40,
},
header: {
flexDirection: 'row',
justifyContent: 'space-between',
alignItems: 'center',
marginBottom: 35,
},
brand: {
color: '#FFFFFF',
fontSize: 25,
fontWeight: '800',
letterSpacing: 2,
},
subtitle: {
color: '#888888',
fontSize: 10,
letterSpacing: 3,
marginTop: 4,
},
liveIndicator: {
flexDirection: 'row',
alignItems: 'center',
gap: 7,
borderWidth: 1,
borderColor: '#333333',
borderRadius: 20,
paddingHorizontal: 12,
paddingVertical: 7,
},
liveDot: {
width: 7,
height: 7,
borderRadius: 4,
backgroundColor: '#FFFFFF',
},
liveText: {
color: '#FFFFFF',
fontSize: 10,
fontWeight: '700',
letterSpacing: 1,
},
heading: {
color: '#FFFFFF',
fontSize: 31,
fontWeight: '800',
letterSpacing: -1,
},
description: {
color: '#999999',
fontSize: 13,
lineHeight: 21,
marginTop: 10,
marginBottom: 25,
},
statistics: {
flexDirection: 'row',
gap: 12,
},
statCard: {
flex: 1,
backgroundColor: '#101010',
borderWidth: 1,
borderColor: '#252525',
borderRadius: 14,
padding: 16,
},
statLabel: {
color: '#999999',
fontSize: 10,
letterSpacing: 1.5,
fontWeight: '700',
},
statValue: {
color: '#FFFFFF',
fontSize: 30,
fontWeight: '800',
marginVertical: 10,
},
statFooter: {
color: '#BBBBBB',
fontSize: 10,
},
sectionHeader: {
marginTop: 35,
marginBottom: 15,
},
sectionTitle: {
color: '#FFFFFF',
fontSize: 20,
fontWeight: '700',
},
typeSelector: {
flexDirection: 'row',
backgroundColor: '#101010',
borderRadius: 10,
padding: 4,
marginBottom: 15,
},
typeButton: {
flex: 1,
paddingVertical: 12,
alignItems: 'center',
borderRadius: 8,
},
typeButtonActive: {
backgroundColor: '#292929',
},
typeText: {
color: '#888888',
fontWeight: '600',
},
typeTextActive: {
color: '#FFFFFF',
},
periodSelector: {
flexDirection: 'row',
flexWrap: 'wrap',
gap: 8,
marginBottom: 15,
},
periodButton: {
borderWidth: 1,
borderColor: '#292929',
borderRadius: 20,
paddingHorizontal: 13,
paddingVertical: 9,
},
periodButtonActive: {
backgroundColor: '#FFFFFF',
borderColor: '#FFFFFF',
},
periodText: {
color: '#AAAAAA',
fontSize: 11,
fontWeight: '600',
},
periodTextActive: {
color: '#000000',
},
countrySelector: {
backgroundColor: '#101010',
borderRadius: 9,
padding: 14,
marginBottom: 15,
},
countryText: {
color: '#FFFFFF',
fontSize: 13,
},
search: {
backgroundColor: '#101010',
borderWidth: 1,
borderColor: '#252525',
borderRadius: 10,
color: '#FFFFFF',
paddingHorizontal: 15,
paddingVertical: 14,
fontSize: 13,
marginBottom: 25,
},
listHeader: {
marginBottom: 15,
},
listTitle: {
color: '#FFFFFF',
fontSize: 18,
fontWeight: '700',
},
listSubtitle: {
color: '#888888',
fontSize: 11,
marginTop: 5,
},
rankingCard: {
flexDirection: 'row',
alignItems: 'center',
backgroundColor: '#101010',
borderWidth: 1,
borderColor: '#252525',
borderRadius: 12,
padding: 15,
marginBottom: 10,
},
rank: {
color: '#FFFFFF',
fontSize: 19,
fontWeight: '800',
width: 48,
},
identity: {
flex: 1,
},
name: {
color: '#FFFFFF',
fontWeight: '700',
fontSize: 13,
},
username: {
color: '#BBBBBB',
fontSize: 11,
marginTop: 5,
},
userId: {
color: '#666666',
fontSize: 10,
marginTop: 4,
},
scoreContainer: {
alignItems: 'flex-end',
},
score: {
color: '#FFFFFF',
fontSize: 15,
fontWeight: '700',
},
movement: {
color: '#999999',
fontSize: 10,
marginTop: 5,
},
loader: {
marginTop: 40,
},
emptyState: {
alignItems: 'center',
backgroundColor: '#101010',
borderRadius: 12,
padding: 30,
marginTop: 5,
},
emptyTitle: {
color: '#FFFFFF',
fontSize: 14,
fontWeight: '700',
marginTop: 15,
},
emptyDescription: {
color: '#888888',
fontSize: 12,
lineHeight: 19,
textAlign: 'center',
marginTop: 8,
},
});
