export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; username: string | null; display_name: string | null; created_at: string | null; };
        Insert: { id: string; username?: string | null; display_name?: string | null; created_at?: string | null; };
        Update: { username?: string | null; display_name?: string | null; };
      };
      photos: {
        Row: {
          id: string; owner_id: string; storage_path: string;
          taken_at: string | null; uploaded_at: string | null; year: number | null;
          caption: string | null; width: number | null; height: number | null;
          thumb_path: string | null; hash: string | null; is_deleted: boolean | null;
        };
        Insert: Partial<Database['public']['Tables']['photos']['Row']> & { owner_id: string; storage_path: string; };
        Update: Partial<Database['public']['Tables']['photos']['Row']>;
      };
      albums: {
        Row: {
          id: string; owner_id: string; title: string; description: string | null; year: number | null;
          visibility: 'private' | 'public'; public_slug: string | null; cover_photo_id: string | null;
          created_at: string | null; updated_at: string | null;
        };
        Insert: Partial<Database['public']['Tables']['albums']['Row']> & { owner_id: string; title: string; };
        Update: Partial<Database['public']['Tables']['albums']['Row']>;
      };
      album_photos: {
        Row: { album_id: string; photo_id: string; position: number | null; };
        Insert: { album_id: string; photo_id: string; position?: number | null; };
        Update: { position?: number | null; };
      };
    };
  };
}
