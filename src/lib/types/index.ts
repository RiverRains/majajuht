export type Locale = "et" | "ru";

export type MemberRole = "chairman" | "board_member";

export type PaymentStatus = "paid" | "debtor";

export type PreferredContact = "phone" | "email" | "sms";

export type InteractionType = "sms" | "email" | "call" | "note" | "complaint";

export type InteractionDirection = "inbound" | "outbound";

export type LinkedItemType =
  | "storage_room"
  | "parking_spot"
  | "electronic_key"
  | "gate_remote";

export const LINKED_ITEM_TYPES: LinkedItemType[] = [
  "storage_room",
  "parking_spot",
  "electronic_key",
  "gate_remote",
];

export const INTERACTION_TYPE_COLORS: Record<InteractionType, string> = {
  sms: "bg-blue-500",
  email: "bg-green-500",
  call: "bg-purple-500",
  note: "bg-gray-400",
  complaint: "bg-amber-500",
};
