import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/authStore';
import { updateProfile } from '@/lib/api/profiles';

export default function EditProfileScreen() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const setProfile = useAuthStore((s) => s.setProfile);

  const [name, setName] = useState(profile?.full_name ?? '');
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!user) return;
    setSaving(true);
    try {
      const updated = await updateProfile(user.id, { full_name: name.trim(), bio: bio.trim() || undefined });
      setProfile(updated);
      router.back();
    } catch (err: any) {
      Alert.alert('Error', err?.message ?? 'Could not save changes.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-slate-100">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-base text-slate-500">Cancel</Text>
        </TouchableOpacity>
        <Text className="text-base font-bold text-slate-900">Edit Profile</Text>
        <TouchableOpacity onPress={handleSave} disabled={saving} className="bg-primary rounded-xl px-4 py-1.5">
          {saving ? <ActivityIndicator size="small" color="white" /> : <Text className="text-white font-semibold">Save</Text>}
        </TouchableOpacity>
      </View>

      <View className="px-4 pt-6">
        <View className="mb-4">
          <Text className="text-sm font-semibold text-slate-600 mb-2">Display name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base text-slate-900"
          />
        </View>
        <View className="mb-4">
          <Text className="text-sm font-semibold text-slate-600 mb-2">Bio</Text>
          <TextInput
            value={bio}
            onChangeText={setBio}
            placeholder="Tell your neighbors a bit about yourself"
            multiline
            numberOfLines={3}
            className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base text-slate-900 min-h-[80px]"
            textAlignVertical="top"
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
