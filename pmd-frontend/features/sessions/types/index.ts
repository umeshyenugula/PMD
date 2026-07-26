export interface DeviceSession {
  id: string;
  user_agent: string;
  ip_address: string | null;
  is_revoked: boolean;
  last_active_at: string;
  created_at: string;
}
