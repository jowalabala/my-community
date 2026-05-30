import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/hooks/useAuth';
import { useCommunityStore } from '@/store/communityStore';
import { createCommunity } from '@/lib/api/communities';
import type { JoinMode, VerificationType } from '@/types';

const JOIN_MODES: { value: JoinMode; label: string; description: string }[] = [
  { value: 'open', label: 'Open', description: 'Anyone can join immediately' },
  { value: 'code_required', label: 'Code required', description: 'Members need the join code' },
  { value: 'approval_required', label: 'Approval required', description: 'You approve each member' },
];

export default function CreateCommunityScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { addCommunity } = useCommunityStore();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [joinMode, setJoinMode] = useState<JoinMode>('code_required');
  const [verificationNeeded, setVerificationNeeded] = useState<VerificationType>('none');
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    if (!name.trim()) { Alert.alert('Name required', 'Please enter a community name.'); return; }
    if (!user) return;

    setLoading(true);
    try {
      const community = await createCommunity({
        name: name.trim(),
        description: description.trim() || undefined,
        city: city.trim() || undefined,
        state: state.trim() || undefined,
        join_mode: joinMode,
        verification_type: joinMode === 'approval_required' ? verificationNeeded : 'none',
        created_by: user.id,
      });
      addCommunity(community);
      router.replace('/(app)/(feed)');
    } catch (err: any) {
      Alert.alert('Error', err?.message ?? 'Could not create community. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center px-4 pt-2 pb-4">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <Ionicons name="arrow-back" size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-slate-900">Create Community</Text>
      </View>

      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}>
        <Field label="Community name *">
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Oakdale Heights"
            className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base text-slate-900"
          />
        </Field>

        <Field label="Description">
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="What makes your neighborhood special?"
            multiline
            numberOfLines={3}
            className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base text-slate-900 min-h-[80px]"
            textAlignVertical="top"
          />
        </Field>

        <View className="flex-row gap-3 mb-4">
          <View className="flex-1">
            <Text className="text-sm font-semibold text-slate-600 mb-2">City</Text>
            <TextInput
              value={city}
              onChangeText={setCity}
              placeholder="Springfield"
              className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base text-slate-900"
            />
          </View>
          <View className="w-20">
            <Text className="text-sm font-semibold text-slate-600 mb-2">State</Text>
            <TextInput
              value={state}
              onChangeText={(t) => setState(t.toUpperCase())}
              placeholder="IL"
              maxLength={2}
              autoCapitalize="characters"
              className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base text-slate-900"
            />
          </View>
        </View>

        <Field label="Who can join?">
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
                {joinMode === mode.value && (
                  <View className="w-2.5 h-2.5 rounded-full bg-primary" />
                )}
              </View>
              <View className="flex-1">
                <Text className={`font-semibold ${joinMode === mode.value ? 'text-primary' : 'text-slate-800'}`}>
                  {mode.label}
                </Text>
                <Text className="text-xs text-slate-500 mt-0.5">{mode.description}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </Field>

        {joinMode === 'approval_required' && (
          <Field label="Verification required from applicants">
            {([
              { value: 'none', label: 'None — just approve by name/photo' },
              { value: 'written_note', label: 'Written note (confirm address)' },
              { value: 'photo_id', label: 'Photo ID upload' },
              { value: 'both', label: 'Both note and photo ID' },
            ] as { value: VerificationType; label: string }[]).map((opt) => (
              <TouchableOpacity
                key={opt.value}
                onPress={() => setVerificationNeeded(opt.value)}
                className={`flex-row items-center p-3 rounded-xl mb-2 border ${
                  verificationNeeded === opt.value ? 'border-primary bg-primary/5' : 'border-slate-200 bg-slate-50'
                }`}
              >
                <View className={`w-5 h-5 rounded-full border-2 mr-3 items-center justify-center ${
                  verificationNeeded === opt.value ? 'border-primary' : 'border-slate-300'
                }`}>
                  {verificationNeeded === opt.value && (
                    <View className="w-2.5 h-2.5 rounded-full bg-primary" />
                  )}
                </View>
                <Text className={`text-sm ${verificationNeeded === opt.value ? 'text-primary font-semibold' : 'text-slate-700'}`}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </Field>
        )}

        <TouchableOpacity
          onPress={handleCreate}
          disabled={loading || !name.trim()}
          className="bg-primary rounded-2xl py-4 items-center mt-4 mb-8"
        >
          {loading
            ? <ActivityIndicator color="white" />
            : <Text className="text-white font-bold text-base">Create Community</Text>
          }
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View className="mb-4">
      <Text className="text-sm font-semibold text-slate-600 mb-2">{label}</Text>
      {children}
    </View>
  );
}
