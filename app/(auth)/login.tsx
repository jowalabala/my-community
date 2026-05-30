import { View, Text, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { signInWithGoogle } from '@/lib/auth';
import { Colors } from '@/constants/colors';
import { Ionicons } from '@expo/vector-icons';

export default function LoginScreen() {
  const [loading, setLoading] = useState(false);

  async function handleGoogleSignIn() {
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      Alert.alert('Sign in failed', err?.message ?? 'Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 items-center justify-center px-8">
        {/* Logo / hero */}
        <View className="w-20 h-20 rounded-3xl bg-primary items-center justify-center mb-6">
          <Ionicons name="home" size={40} color="white" />
        </View>

        <Text className="text-3xl font-bold text-slate-900 mb-2 text-center">
          My Community
        </Text>
        <Text className="text-base text-slate-500 text-center mb-12">
          Stay connected with your neighborhood.{'\n'}Events, chats, and everything in between.
        </Text>

        {/* Sign in button */}
        <TouchableOpacity
          onPress={handleGoogleSignIn}
          disabled={loading}
          className="w-full flex-row items-center justify-center bg-white border border-slate-200 rounded-2xl py-4 px-6 shadow-sm"
          style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 2 }}
        >
          {loading ? (
            <ActivityIndicator size="small" color={Colors.primary} />
          ) : (
            <>
              <Ionicons name="logo-google" size={20} color="#EA4335" />
              <Text className="ml-3 text-base font-semibold text-slate-800">
                Continue with Google
              </Text>
            </>
          )}
        </TouchableOpacity>

        <Text className="mt-8 text-xs text-slate-400 text-center">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </Text>
      </View>
    </SafeAreaView>
  );
}
