
import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const C = {
  bg: '#070910',
  card: '#101426',
  border: '#252B46',
  white: '#F5F3FF',
  muted: '#929BB3',
  cyan: '#67E8F9',
  purple: '#B9A1FF',
};

const options = [
  { code: '01', title: 'Personal Profile', subtitle: 'Identity and personal information' },
  { code: '02', title: 'Preferences', subtitle: 'Customize your experience' },
  { code: '03', title: 'Privacy & Security', subtitle: 'Account protection and privacy' },
  { code: '04', title: 'Notifications', subtitle: 'Communication preferences' },
  { code: '05', title: 'About UT-VL', subtitle: 'Platform information and vision' },
];

export default function AccountScreen() {
  return (
    <SafeAreaView style={s.safe}>
      <ScrollView
        contentContainerStyle={s.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.header}>
          <View>
            <Text style={s.brand}>
              UT<Text style={{color:C.cyan}}>·</Text>VL
            </Text>
            <Text style={s.brandCaption}>USE OF TIME FOR VALUE OF LIFE</Text>
          </View>
          <View style={s.headerTag}>
            <Text style={s.headerTagText}>ACCOUNT</Text>
          </View>
        </View>

        <View style={s.intro}>
          <Text style={s.eyebrow}>YOUR DIGITAL IDENTITY / 03</Text>
          <Text style={s.title}>Account</Text>
          <Text style={s.subtitle}>
            Manage your identity, preferences and platform experience.
          </Text>
        </View>

        <View style={s.profile}>
          <View style={s.profileTop}>
            <View style={s.avatar}>
              <Text style={s.avatarText}>U</Text>
            </View>
            <View style={s.profileInfo}>
              <Text style={s.profileName}>Welcome to UT-VL</Text>
              <Text style={s.profileEmail}>Account information</Text>
            </View>
            <View style={s.profileIndicator} />
          </View>

          <View style={s.profileDivider} />

          <View style={s.profileBottom}>
            <Text style={s.profileLabel}>ACCOUNT STATUS</Text>
            <Text style={s.profileValue}>NOT CONNECTED</Text>
          </View>
        </View>

        <View style={s.sectionHeader}>
          <View>
            <Text style={s.sectionTitle}>Account settings</Text>
            <Text style={s.sectionSubtitle}>CONFIGURATION & CONTROL</Text>
          </View>
          <Text style={s.sectionCount}>05</Text>
        </View>

        <View style={s.options}>
          {options.map((item, index) => (
            <TouchableOpacity
              key={item.code}
              style={[
                s.option,
                index === options.length - 1 && s.lastOption,
              ]}
              activeOpacity={0.7}
            >
              <Text style={s.optionCode}>{item.code}</Text>

              <View style={s.optionInfo}>
                <Text style={s.optionTitle}>{item.title}</Text>
                <Text style={s.optionSubtitle}>{item.subtitle}</Text>
              </View>

              <Text style={s.arrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={s.footer}>
          <Text style={s.footerBrand}>UT·VL</Text>
          <Text style={s.footerText}>
            THINK BEYOND. BUILD WITHOUT LIMITS.
          </Text>
          <Text style={s.version}>MOBILE EXPERIENCE / 1.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.bg,
  },
  container: {
    paddingHorizontal: 21,
    paddingTop: 12,
    paddingBottom: 45,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 37,
  },
  brand: {
    color: C.white,
    fontSize: 27,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  brandCaption: {
    color: C.muted,
    fontSize: 7,
    letterSpacing: 1.5,
    marginTop: 3,
  },
  headerTag: {
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 5,
  },
  headerTagText: {
    color: C.cyan,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  intro: {
    marginBottom: 24,
  },
  eyebrow: {
    color: C.cyan,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2,
  },
  title: {
    color: C.white,
    fontSize: 35,
    fontWeight: '900',
    marginTop: 10,
    letterSpacing: -1,
  },
  subtitle: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 20,
    marginTop: 8,
  },
  profile: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 15,
    padding: 18,
    marginBottom: 34,
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 53,
    height: 53,
    borderRadius: 13,
    backgroundColor: '#24213D',
    borderWidth: 1,
    borderColor: '#7560AD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: C.cyan,
    fontSize: 24,
    fontWeight: '900',
  },
  profileInfo: {
    flex: 1,
    marginLeft: 14,
  },
  profileName: {
    color: C.white,
    fontSize: 14,
    fontWeight: '800',
  },
  profileEmail: {
    color: C.muted,
    fontSize: 10,
    marginTop: 5,
  },
  profileIndicator: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: C.purple,
  },
  profileDivider: {
    height: 1,
    backgroundColor: C.border,
    marginVertical: 17,
  },
  profileBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  profileLabel: {
    color: C.muted,
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  profileValue: {
    color: C.purple,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 17,
  },
  sectionTitle: {
    color: C.white,
    fontSize: 18,
    fontWeight: '800',
  },
  sectionSubtitle: {
    color: C.muted,
    fontSize: 8,
    letterSpacing: 1.5,
    marginTop: 6,
  },
  sectionCount: {
    color: C.cyan,
    fontSize: 12,
    fontWeight: '800',
  },
  options: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 14,
    paddingHorizontal: 15,
  },
  option: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  lastOption: {
    borderBottomWidth: 0,
  },
  optionCode: {
    color: C.purple,
    fontSize: 10,
    fontWeight: '800',
    width: 35,
  },
  optionInfo: {
    flex: 1,
  },
  optionTitle: {
    color: C.white,
    fontSize: 12,
    fontWeight: '800',
  },
  optionSubtitle: {
    color: C.muted,
    fontSize: 9,
    marginTop: 5,
  },
  arrow: {
    color: C.cyan,
    fontSize: 23,
    paddingLeft: 10,
  },
  footer: {
    alignItems: 'center',
    marginTop: 38,
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingTop: 23,
  },
  footerBrand: {
    color: C.white,
    fontSize: 19,
    fontWeight: '900',
    letterSpacing: 2,
  },
  footerText: {
    color: C.muted,
    fontSize: 8,
    letterSpacing: 1.3,
    marginTop: 9,
  },
  version: {
    color: '#626B83',
    fontSize: 8,
    letterSpacing: 1.2,
    marginTop: 12,
  },
});

