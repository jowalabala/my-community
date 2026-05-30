import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useCreatePost } from '@/hooks/usePosts';
import { useUpload } from '@/hooks/useUpload';
import { useAuth } from '@/hooks/useAuth';
import { useCommunity } from '@/hooks/useCommunity';

export default function NewPostScreen() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const { activeCommunityId } = useCommunity();
  const createPost = useCreatePost();
  const { pickAndUpload, uploading } = useUpload('post-images');

  const [content, setContent] = useState('');
  const [imageUrls, setImageUrls] = useState<string[]>([]);

  async function handleAddImage() {
    const url = await pickAndUpload();
    if (url) setImageUrls((prev) => [...prev, url]);
  }

  async function handleSubmit() {
    if (!content.trim() && imageUrls.length === 0) {
      Alert.alert('Empty post', 'Please write something or add an image.');
      return;
    }
    if (!user || !activeCommunityId) return;

    createPost.mutate(
      { community_id: activeCommunityId, author_id: user.id, content: content.trim(), image_urls: imageUrls },
      {
        onSuccess: () => router.back(),
        onError: (err: any) => Alert.alert('Error', err?.message ?? 'Could not post.'),
      }
    );
  }

  const submitting = createPost.isPending;

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-slate-100">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-base text-slate-500">Cancel</Text>
        </TouchableOpacity>
        <Text className="text-base font-bold text-slate-900">New Post</Text>
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={submitting || uploading}
          className="bg-primary rounded-xl px-4 py-1.5"
        >
          {submitting
            ? <ActivityIndicator size="small" color="white" />
            : <Text className="text-white font-semibold">Post</Text>
          }
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-4 pt-4">
        <View className="flex-row">
          <View className="w-10 h-10 rounded-full bg-slate-200 mr-3 items-center justify-center">
            <Text className="text-slate-600 font-bold">
              {profile?.full_name?.[0]?.toUpperCase() ?? '?'}
            </Text>
          </View>
          <View className="flex-1">
            <Text className="font-semibold text-slate-900">{profile?.full_name}</Text>
            <TextInput
              value={content}
              onChangeText={setContent}
              placeholder="What's happening in your neighborhood?"
              multiline
              autoFocus
              className="text-base text-slate-800 mt-2 min-h-[100px]"
              textAlignVertical="top"
            />
          </View>
        </View>

        {/* Image previews */}
        {imageUrls.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-4">
            {imageUrls.map((url, idx) => (
              <View key={url} className="mr-2 relative">
                <Image source={{ uri: url }} className="w-24 h-24 rounded-xl" />
                <TouchableOpacity
                  onPress={() => setImageUrls((prev) => prev.filter((_, i) => i !== idx))}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-slate-800 rounded-full items-center justify-center"
                >
                  <Ionicons name="close" size={12} color="white" />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        )}

        {/* Add image button */}
        <TouchableOpacity
          onPress={handleAddImage}
          disabled={uploading || imageUrls.length >= 4}
          className="flex-row items-center mt-4 py-3 border border-dashed border-slate-300 rounded-xl justify-center"
        >
          {uploading
            ? <ActivityIndicator size="small" color="#64748B" />
            : <>
                <Ionicons name="image-outline" size={20} color="#64748B" />
                <Text className="ml-2 text-slate-500">
                  {imageUrls.length >= 4 ? 'Max 4 images' : 'Add photo'}
                </Text>
              </>
          }
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
