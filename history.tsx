
import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const C = {
  bg: '#070910',
  card: '#111426',
  border: '#292D48',
  white: '#F5F3FF',
  muted: '#9CA3B8',
  cyan: '#67E8F9',
  purple: '#B9A1FF',
};

export default function HistoryScreen() {
  return (
    <SafeAreaView style={s.safe}>
      <ScrollView contentContainerStyle={s.container}>
        <Text style={s.brand}>UT<Text style={{color:C.cyan}}>·</Text>VL</Text>

        <Text style={s.eyebrow}>YOUR LEARNING JOURNEY</Text>
        <Text style={s.title}>Watch History</Text>
        <Text style={s.subtitle}>
          Revisit the knowledge you've discovered.
        </Text>

        <View style={s.stats}>
          <View>
            <Text style={s.statNumber}>0</Text>
            <Text style={s.statLabel}>Videos watched</Text>
          </View>
          <View>
            <Text style={s.statNumber}>0h</Text>
            <Text style={s.statLabel}>Learning time</Text>
          </View>
        </View>

        <Text style={s.heading}>Recently watched</Text>

        <View style={s.empty}>
          <Text style={s.emptyIcon}>◷</Text>
          <Text style={s.emptyTitle}>Your journey starts here.</Text>
          <Text style={s.emptyText}>
            Videos you watch will appear here,
            so you can continue learning anytime.
          </Text>
        </View>

        <Text style={s.footer}>
          DISCOVER KNOWLEDGE. EXPLORE IDEAS.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {flex:1, backgroundColor:C.bg},
  container: {padding:22, paddingBottom:40},
  brand: {fontSize:27, fontWeight:'900', color:C.white},
  eyebrow: {
    color:C.cyan, fontSize:9, letterSpacing:2,
    fontWeight:'800', marginTop:30,
  },
  title: {
    color:C.white, fontSize:32,
    fontWeight:'900', marginTop:9,
  },
  subtitle: {
    color:C.muted, fontSize:13,
    marginTop:9, lineHeight:21,
  },
  stats: {
    flexDirection:'row', justifyContent:'space-around',
    backgroundColor:C.card, borderWidth:1,
    borderColor:C.border, borderRadius:17,
    padding:22, marginTop:28,
  },
  statNumber: {
    color:C.cyan, fontSize:27, fontWeight:'900',
    textAlign:'center',
  },
  statLabel: {
    color:C.muted, fontSize:10, marginTop:6,
  },
  heading: {
    color:C.white, fontSize:18,
    fontWeight:'800', marginTop:35,
  },
  empty: {
    alignItems:'center', justifyContent:'center',
    backgroundColor:C.card, borderWidth:1,
    borderColor:C.border, borderRadius:18,
    padding:30, marginTop:16,
  },
  emptyIcon: {color:C.purple, fontSize:48},
  emptyTitle: {
    color:C.white, fontSize:16,
    fontWeight:'800', marginTop:15,
  },
  emptyText: {
    color:C.muted, fontSize:12,
    textAlign:'center', lineHeight:20, marginTop:9,
  },
  footer: {
    color:C.muted, fontSize:8,
    textAlign:'center', letterSpacing:1.4,
    marginTop:40,
  },
});
