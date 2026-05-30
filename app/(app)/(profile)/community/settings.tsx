import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCommunity } from '@/hooks/useCommunity';
import { useCommunityStore } from '@/store/communityStore';
import { updateCommunity } from '@/lib/api/communities';
import { QK } from '@/constants/queryKeys';
import type { JoinMode, VerificationType } from '@/types';

const JOIN_MODES: { value: JoinMode; label: string }[] = [
  { value: 'open', label: 'Open — anyone can join' },
  { value: 'code_required', label: 'Code required' },
  { value: 'approval_required', label: 'Approval required' },
];

export default function CommunitySettingsScreen() {
  const router = useRouter();
  const { activeCommunity } = useCommunity();
  const { joinedCommunities, setJoinedCommunities } = useCommunityStore();
  const qc = useQueryClient();

  const [name, setName] = useState(activeCommunity?.name ?? '');
  const [description, setDescription] = useState(activeCommunity?.description ?? '');
  const [joinMode, setJoinMode] = useState<JoinMode>(activeCommunity?.join_mode ?? 'code_required');
  const [codeCopied, setCodeCopied] = useState(false);

  const update = useMutation({
    mutationFn: () =>
      updateCommunity(activeCommunity!.id, {
        name: name.trim(),
        description: description.trim() || undefined,
        join_mode: joinMode,
      }),
    onSuccess: (updated) => {
      setJoinedCommunities(
        joinedCommunities.map((c) => (c.id === updated.id ? updated : c))
      );
      Alert.alert('Saved', 'Community settings updated.');
    },
    onError: (err: any) => Alert.alert('Error', err?.message ?? 'Could not save.'),
  });

  async function handleCopyCode() {
    if (!activeCommunity?.join_code) return;
    await Clipboard.setStringAsync(activeCommunity.join_code);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
  }

  if (!activeCommunity) return null;

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-slate-100">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <Ionicons name="arrow-back" size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-slate-900 flex-1">Community Settings</Text>
        <TouchableOpacity
          onPress={() => update.mutate()}
          disabled={update.isPending || !name.trim()}
          className="bg-primary rounded-xl px-4 py-1.5"
        >
          {update.isPending
            ? <ActivityIndicator size="small" color="white" />
            : <Text className="text-white font-semibold">Save</Text>
          }
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-4 pt-5">
        {/* Join code — read only, copyable */}
        <View className="mb-5 bg-slate-50 border border-slate-200 rounded-2xl p-4">
          <Text className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">
            Join Code
          </Text>
          <View className="flex-row items-center justify-between">
            <Text className="text-2xl font-mono font-bold text-slate-800 tracking-widest">
              {activeCommunity.join_code}
            </Text>
            <TouchableOpacity
              onPress={handleCopyCode}
              className={`flex-row items-center px-3 py-1.5 rounded-xl ${codeCopied ? 'bg-green-100' : 'bg-white border border-slate-200'}`}
            >
              <Ionicons
                name={codeCopied ? 'checkmark' : 'copy-outline'}
                size={16}
                color={codeCopied ? '#16A34A' : '#64748B'}
              />
              <Text className={`ml-1.5 text-sm font-semibold ${codeCopied ? 'text-green-700' : 'text-slate-600'}`}>
                {codeCopied ? 'Copied!' : 'Copy'}
              </Text>
            </TouchableOpacity>
          </View>
          <Text className="text-xs text-slate-400 mt-2">
            Share this code with residents to let them join.
          </Text>
        </View>

        {/* Name */}
        <View className="mb-4">
          <Text className="text-sm font-semibold text-slate-600 mb-2">Community name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Community name"
            className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base text-slate-900"
          />
        </View>

        {/* Description */}
        <View className="mb-4">
          <Text className="text-sm font-semibold text-slate-600 mb-2">Description</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Describe your neighborhood..."
            multiline
            numberOfLines={3}
            className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base text-slate-900 min-h-[80px]"
            textAlignVertical="top"
          />
        </View>

        {/* Join mode */}
        <View className="mb-8">
          <Text className="text-sm font-semibold text-slate-600 mb-2">Who can join?</Text>
          {JOIN_MODES.map((mode) => (
            <TouchableOpacity
              key={mode.value}
              onPress={() => setJoinMode(mode.value)}
              className={`flex-row items-center p-4 rounded-xl mb-2 border ${
                joinMode === mode.value ? 'border-primary bg-primary/5' : 'border-slate-200 bg-slate-50'
              }`}
            >
              <View className={`w-5 h-5 rounded-full border-2 mr-3 items-center justify-center ${
                joinMode === mode.value ? 'border-primary' : 'border-slate-300'
              }`}>
                {joinMode === mode.value && <View className="w-2.5 h-2.5 rounded-full bg-primary" />}
              </View>
              <Text className={`font-medium ${joinMode === mode.value ? 'text-primary' : 'text-slate-700'}`}>
                {mode.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
