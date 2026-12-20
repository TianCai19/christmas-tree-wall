import type { OrnamentId } from "@/lib/ornaments";

export interface Wish {
  id: number;
  nickname: string;
  message: string;
  ornament: OrnamentId;
  photoUrl: string | null;
  createdAt: string;
}
