import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description?: string;
}

export function EmptyState({ icon, title, description }: Props) {
  return (
    <View className="flex-1 items-center justify-center py-16 px-8">
      <Ionicons name={icon} size={48} color="#CBD5E1" />
      <Text className="mt-4 text-lg font-semibold text-slate-400 text-center">{title}</Text>
      {description && (
        <Text className="mt-2 text-sm text-slate-400 text-center">{description}</Text>
      )}
    </View>
  );
}
