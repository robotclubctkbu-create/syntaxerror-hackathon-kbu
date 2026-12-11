import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

export const DEFAULT_FLOORS = [
  { id: 'F3A', name: 'ชั้น 3A', sub_label: 'โซนหลักชั้น 3', total: 40, occupied: 34 },
  { id: 'F3B', name: 'ชั้น 3B', sub_label: 'โซนย่อยชั้น 3', total: 40, occupied: 22 },
  { id: 'F4A', name: 'ชั้น 4A', sub_label: 'โซนหลักชั้น 4', total: 25, occupied: 20 },
  { id: 'F4B', name: 'ชั้น 4B', sub_label: 'ชั้นย่อยโซน 4', total: 25, occupied: 25 },
  { id: 'F5A', name: 'ชั้น 5A', sub_label: 'โซนหลักชั้น 5', total: 45, occupied: 18 },
  { id: 'F5B', name: 'ชั้น 5B', sub_label: 'โซนย่อยชั้น 5', total: 45, occupied: 12 },
  { id: 'F6A', name: 'ชั้น 6A', sub_label: 'โซนหลักชั้น 6', total: 50, occupied: 15 },
  { id: 'F6B', name: 'ชั้น 6B', sub_label: 'โซนย่อยชั้น 6', total: 50, occupied: 15 },
];

export const SHIFTS = [
  'รอบเช้า (08:30 - 09:00 น.)',
  'รอบเที่ยง (12:00 - 12:30 น.)',
  'รอบบ่าย (15:30 - 16:00 น.)',
];

export const STAFF_USERS = [
  { id: 'KBU-SEC-01', pin: '1234', name: 'จนท. สมชาย ใจดี' },
  { id: 'KBU-SEC-02', pin: '1234', name: 'จนท. วิภา รักษาการณ์' },
];