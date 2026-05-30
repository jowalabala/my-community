import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export default function OnboardingScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 px-6 pt-12">
        <Text className="text-2xl font-bold text-slate-900 mb-2">
          Welcome to My Community
        </Text>
        <Text className="text-base text-slate-500 mb-10">
          Join an existing community or create a new one for your neighborhood.
        </Text>

        <TouchableOpacity
          onPress={() => router.push('/(auth)/join-community')}
          className="bg-primary rounded-2xl p-6 mb-4 flex-row items-center"
        >
          <View className="w-12 h-12 bg-white/20 rounded-xl items-center justify-center mr-4">
            <Ionicons name="people" size={24} color="white" />
          </View>
          <View className="flex-1">
            <Text className="text-lg font-bold text-white">Join a Community</Text>
            <Text className="text-sm text-blue-100 mt-1">
              Enter a code or search by name
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="white" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push('/(auth)/create-community')}
          className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex-row items-center"
        >
          <View className="w-12 h-12 bg-primary/10 rounded-xl items-center justify-center mr-4">
            <Ionicons name="add-circle" size={24} color="#2563EB" />
          </View>
          <View className="flex-1">
            <Text className="text-lg font-bold text-slate-900">Create a Community</Text>
            <Text className="text-sm text-slate-500 mt-1">
              Start a new neighborhood community
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
