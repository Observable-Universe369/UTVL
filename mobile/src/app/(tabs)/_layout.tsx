
import React from 'react';
import { NativeTabs } from 'expo-router/native-tabs';

const COLORS = {
  background: '#08090B',
  active: '#FFFFFF',
  inactive: '#9299A3',
};

export default function TabsLayout() {
  return (
    <NativeTabs
      backgroundColor={COLORS.background}
      indicatorColor="#293039"
      labelStyle={{
        selected: {
          color: COLORS.active,
        },
        default: {
          color: COLORS.inactive,
        },
      }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>
          Home
        </NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="house.fill"
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="explore">
        <NativeTabs.Trigger.Label>
          Discover
        </NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="safari.fill"
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="community">
        <NativeTabs.Trigger.Label>
          Community
        </NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="person.3.fill"
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="saved">
        <NativeTabs.Trigger.Label>
          Saved
        </NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="bookmark.fill"
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Label>
          You
        </NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="person.crop.circle.fill"
          renderingMode="template"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
