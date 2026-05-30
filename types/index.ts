export type CommunityRole = 'admin' | 'moderator' | 'member';
export type RSVPStatus = 'going' | 'maybe' | 'not_going';
export type AnnouncementPriority = 'low' | 'normal' | 'high' | 'urgent';
export type JoinMode = 'open' | 'code_required' | 'approval_required';
export type VerificationType = 'none' | 'written_note' | 'photo_id' | 'both';
export type JoinRequestStatus = 'pending' | 'approved' | 'denied';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  bio: string | null;
  push_token: string | null;
  created_at: string;
  updated_at: string;
}

export interface Community {
  id: string;
  name: string;
  description: string | null;
  avatar_url: string | null;
  join_code: string;
  join_mode: JoinMode;
  verification_type: VerificationType;
  city: string | null;
  state: string | null;
  zip_code: string | null;
  created_by: string;
  created_at: string;
}

export interface CommunityMember {
  id: string;
  community_id: string;
  user_id: string;
  role: CommunityRole;
  joined_at: string;
  profile?: Profile;
}

export interface Post {
  id: string;
  community_id: string;
  author_id: string;
  content: string;
  image_urls: string[];
  like_count: number;
  comment_count: number;
  created_at: string;
  updated_at: string;
  author?: Profile;
  liked_by_me?: boolean;
}

export interface Comment {
  id: string;
  post_id: string;
  author_id: string;
  content: string;
  created_at: string;
  author?: Profile;
}

export interface Event {
  id: string;
  community_id: string;
  created_by: string;
  title: string;
  description: string | null;
  location: string | null;
  image_url: string | null;
  start_time: string;
  end_time: string | null;
  rsvp_count: number;
  is_cancelled: boolean;
  created_at: string;
  organizer?: Profile;
  my_rsvp?: RSVPStatus | null;
}

export interface Announcement {
  id: string;
  community_id: string;
  created_by: string;
  title: string;
  content: string;
  priority: AnnouncementPriority;
  is_pinned: boolean;
  expires_at: string | null;
  image_url: string | null;
  created_at: string;
  author?: Profile;
}

export interface Channel {
  id: string;
  community_id: string;
  name: string;
  description: string | null;
  is_default: boolean;
  created_by: string;
  created_at: string;
  unread_count?: number;
  last_message?: string | null;
  last_message_at?: string | null;
}

export interface Message {
  id: string;
  channel_id: string;
  author_id: string;
  content: string | null;
  image_url: string | null;
  reply_to_id: string | null;
  is_deleted: boolean;
  created_at: string;
  author?: Profile;
  reply_to?: Message | null;
}

export interface JoinRequest {
  id: string;
  community_id: string;
  user_id: string;
  status: JoinRequestStatus;
  note: string | null;
  id_image_url: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  denial_reason: string | null;
  created_at: string;
  profile?: Profile;
  community?: Community;
}

export interface AIMessage {
  role: 'user' | 'assistant';
  content: string;
}
