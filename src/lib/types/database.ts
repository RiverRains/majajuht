export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string;
          name: string;
          address: string;
          city: string;
          reg_code: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          address?: string;
          city?: string;
          reg_code?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          address?: string;
          city?: string;
          reg_code?: string;
          updated_at?: string;
        };
      };
      members: {
        Row: {
          id: string;
          user_id: string;
          org_id: string;
          role: "chairman" | "board_member";
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          org_id: string;
          role?: "chairman" | "board_member";
          created_at?: string;
        };
        Update: {
          role?: "chairman" | "board_member";
        };
      };
      apartments: {
        Row: {
          id: string;
          org_id: string;
          number: string;
          area_m2: number;
          ownership_share_pct: number;
          floor: number | null;
          entrance: string | null;
          rooms: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          org_id: string;
          number: string;
          area_m2?: number;
          ownership_share_pct?: number;
          floor?: number | null;
          entrance?: string | null;
          rooms?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          number?: string;
          area_m2?: number;
          ownership_share_pct?: number;
          floor?: number | null;
          entrance?: string | null;
          rooms?: number | null;
          updated_at?: string;
        };
      };
      residents: {
        Row: {
          id: string;
          org_id: string;
          apartment_id: string | null;
          name: string;
          phone: string;
          email: string;
          preferred_contact: "phone" | "email" | "sms";
          is_owner: boolean;
          payment_status: "paid" | "debtor";
          months_behind: number;
          private_notes: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          org_id: string;
          apartment_id?: string | null;
          name: string;
          phone?: string;
          email?: string;
          preferred_contact?: "phone" | "email" | "sms";
          is_owner?: boolean;
          payment_status?: "paid" | "debtor";
          months_behind?: number;
          private_notes?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          apartment_id?: string | null;
          name?: string;
          phone?: string;
          email?: string;
          preferred_contact?: "phone" | "email" | "sms";
          is_owner?: boolean;
          payment_status?: "paid" | "debtor";
          months_behind?: number;
          private_notes?: string;
          updated_at?: string;
        };
      };
      interactions: {
        Row: {
          id: string;
          org_id: string;
          resident_id: string;
          type: "sms" | "email" | "call" | "note" | "complaint";
          direction: "inbound" | "outbound";
          subject: string | null;
          body: string;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          org_id: string;
          resident_id: string;
          type: "sms" | "email" | "call" | "note" | "complaint";
          direction?: "inbound" | "outbound";
          subject?: string | null;
          body?: string;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          type?: "sms" | "email" | "call" | "note" | "complaint";
          direction?: "inbound" | "outbound";
          subject?: string | null;
          body?: string;
        };
      };
      vehicles: {
        Row: {
          id: string;
          org_id: string;
          resident_id: string;
          plate_number: string;
          make: string;
          color: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          org_id: string;
          resident_id: string;
          plate_number: string;
          make?: string;
          color?: string;
          created_at?: string;
        };
        Update: {
          plate_number?: string;
          make?: string;
          color?: string;
        };
      };
      linked_items: {
        Row: {
          id: string;
          org_id: string;
          type: "storage_room" | "parking_spot" | "electronic_key" | "gate_remote";
          apartment_id: string | null;
          resident_id: string | null;
          identifier: string;
          notes: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          org_id: string;
          type: "storage_room" | "parking_spot" | "electronic_key" | "gate_remote";
          apartment_id?: string | null;
          resident_id?: string | null;
          identifier: string;
          notes?: string;
          created_at?: string;
        };
        Update: {
          type?: "storage_room" | "parking_spot" | "electronic_key" | "gate_remote";
          apartment_id?: string | null;
          resident_id?: string | null;
          identifier?: string;
          notes?: string;
        };
      };
      org_settings: {
        Row: {
          id: string;
          org_id: string;
          enabled_list_types: string[];
          locale_preference: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          org_id: string;
          enabled_list_types?: string[];
          locale_preference?: string;
          updated_at?: string;
        };
        Update: {
          enabled_list_types?: string[];
          locale_preference?: string;
          updated_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: {
      my_org_ids: {
        Args: Record<string, never>;
        Returns: string[];
      };
    };
    Enums: {
      member_role: "chairman" | "board_member";
      payment_status: "paid" | "debtor";
      preferred_contact: "phone" | "email" | "sms";
      interaction_type: "sms" | "email" | "call" | "note" | "complaint";
      interaction_direction: "inbound" | "outbound";
      linked_item_type: "storage_room" | "parking_spot" | "electronic_key" | "gate_remote";
    };
  };
};

// Convenience row types
export type Organization = Database["public"]["Tables"]["organizations"]["Row"];
export type Member = Database["public"]["Tables"]["members"]["Row"];
export type Apartment = Database["public"]["Tables"]["apartments"]["Row"];
export type Resident = Database["public"]["Tables"]["residents"]["Row"];
export type Interaction = Database["public"]["Tables"]["interactions"]["Row"];
export type Vehicle = Database["public"]["Tables"]["vehicles"]["Row"];
export type LinkedItem = Database["public"]["Tables"]["linked_items"]["Row"];
export type OrgSettings = Database["public"]["Tables"]["org_settings"]["Row"];

// Extended types with joins
export type ResidentWithApartment = Resident & {
  apartment: Apartment | null;
};

export type ResidentWithDetails = Resident & {
  apartment: Apartment | null;
  vehicles: Vehicle[];
  linked_items: LinkedItem[];
  interactions: Interaction[];
};
