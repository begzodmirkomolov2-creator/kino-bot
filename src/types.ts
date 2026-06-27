/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Episode {
  number: number;
  file_id: string;
}

export interface Movie {
  code: string;
  type: 'movie' | 'series';
  title: string;
  description: string;
  rating: number | null;
  genre: string;
  year: string;
  trailer_url: string;
  vip_only: boolean;
  views: number;
  likes: string[]; // array of user IDs
  dislikes: string[]; // array of user IDs
  poster_file_id?: string;
  file_id?: string; // only for 'movie'
  episodes?: Episode[]; // only for 'series'
  added_at: string;
}

export interface Channel {
  username: string; // e.g. "@kinouz_cinema"
  title: string;
}

export interface User {
  id: string;
  first_name: string;
  username: string;
  is_vip: boolean;
  vip_until: string | null;
  favorites: string[]; // array of movie codes
  joined_at: string;
}

export interface PaymentPlan {
  id: string;
  label: string;
  days: number;
  price: string;
}

export interface PaymentRequest {
  id: number;
  user_id: string;
  first_name: string;
  username: string;
  plan: PaymentPlan;
  status: 'pending' | 'approved' | 'rejected';
  receipt_url?: string;
  requested_at: string;
}

export interface AppSettings {
  card_number: string;
  card_owner: string;
  plans: PaymentPlan[];
}

export interface Broadcast {
  id: number;
  text: string;
  media_type: 'none' | 'video' | 'voice';
  file_id: string | null;
  button_text: string | null;
  button_url: string | null;
  status: 'pending' | 'sending' | 'completed' | 'failed';
  total_users: number;
  sent_users: number;
  created_at: string;
}
