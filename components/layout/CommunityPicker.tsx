import { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCommunity } from '@/hooks/useCommunity';

export function CommunityPicker() {
  const { activeCommunity, joinedCommunities, setActiveCommunity } = useCommunity();
  const [open, setOpen] = useState(false);

  if (!activeCommunity) return null;

  return (
    <>
      <TouchableOpacity
        onPress={() => setOpen(true)}
        className="flex-row items-center"
      >
        <Text className="text-lg font-bold text-slate-900 mr-1" numberOfLines={1}>
          {activeCommunity.name}
        </Text>
        {joinedCommunities.length > 1 && (
          <Ionicons name="chevron-down" size={16} color="#64748B" />
        )}
      </TouchableOpacity>

      <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable className="flex-1 bg-black/30" onPress={() => setOpen(false)}>
          <View className="absolute top-24 left-4 right-4 bg-white rounded-2xl shadow-xl overflow-hidden">
            <Text className="text-xs font-bold text-slate-400 uppercase tracking-wide px-4 pt-4 pb-2">
              Switch Community
            </Text>
            {joinedCommunities.map((c) => (
              <TouchableOpacity
                key={c.id}
                onPress={() => { setActiveCommunity(c.id); setOpen(false); }}
                className={`flex-row items-center px-4 py-3 ${
                  c.id === activeCommunity.id ? 'bg-primary/5' : ''
                }`}
              >
                <View className="w-9 h-9 rounded-xl bg-primary/10 items-center justify-center mr-3">
                  <Ionicons name="home" size={16} color="#2563EB" />
                </View>
                <Text className={`flex-1 font-semibold ${c.id === activeCommunity.id ? 'text-primary' : 'text-slate-800'}`}>
                  {c.name}
                </Text>
                {c.id === activeCommunity.id && (
                  <Ionicons name="checkmark" size={18} color="#2563EB" />
                )}
              </TouchableOpacity>
            ))}
            <View className="h-4" />
          </View>
        </Pressable>
      </Modal>
    </>
  );
}
