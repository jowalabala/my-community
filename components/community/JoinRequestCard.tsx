import { View, Text, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { formatDistanceToNow } from 'date-fns';
import { Ionicons } from '@expo/vector-icons';
import type { JoinRequest } from '@/types';

interface Props {
  request: JoinRequest;
  onApprove: () => void;
  onDeny: () => void;
  loading: boolean;
}

export function JoinRequestCard({ request, onApprove, onDeny, loading }: Props) {
  const timeAgo = formatDistanceToNow(new Date(request.created_at), { addSuffix: true });

  return (
    <View className="bg-white border border-slate-200 rounded-2xl p-4 mb-3">
      {/* Applicant header */}
      <View className="flex-row items-center mb-3">
        <View className="w-10 h-10 rounded-full bg-primary/20 items-center justify-center mr-3">
          <Text className="text-primary font-bold">
            {request.profile?.full_name?.[0]?.toUpperCase() ?? '?'}
          </Text>
        </View>
        <View className="flex-1">
          <Text className="font-semibold text-slate-900">{request.profile?.full_name}</Text>
          <Text className="text-xs text-slate-400">{request.profile?.email} · {timeAgo}</Text>
        </View>
      </View>

      {/* Written note */}
      {request.note && (
        <View className="bg-slate-50 rounded-xl p-3 mb-3">
          <Text className="text-xs font-semibold text-slate-400 mb-1">Note from applicant</Text>
          <Text className="text-sm text-slate-700">{request.note}</Text>
        </View>
      )}

      {/* Photo ID */}
      {request.id_image_url && (
        <View className="mb-3">
          <Text className="text-xs font-semibold text-slate-400 mb-2">Submitted ID</Text>
          <Image
            source={{ uri: request.id_image_url }}
            className="w-full h-36 rounded-xl"
            resizeMode="cover"
          />
        </View>
      )}

      {/* Actions */}
      <View className="flex-row gap-2 mt-1">
        <TouchableOpacity
          onPress={onDeny}
          disabled={loading}
          className="flex-1 flex-row items-center justify-center py-2.5 rounded-xl border border-red-200 bg-red-50"
        >
          {loading ? (
            <ActivityIndicator size="small" color="#DC2626" />
          ) : (
            <>
              <Ionicons name="close-circle-outline" size={18} color="#DC2626" />
              <Text className="ml-1.5 text-sm font-semibold text-red-600">Deny</Text>
            </>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onApprove}
          disabled={loading}
          className="flex-1 flex-row items-center justify-center py-2.5 rounded-xl bg-green-500"
        >
          {loading ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <>
              <Ionicons name="checkmark-circle-outline" size={18} color="white" />
              <Text className="ml-1.5 text-sm font-semibold text-white">Approve</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}
