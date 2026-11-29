export type Language = 'en' | 'bn';

export type NavPage =
  | 'home'
  | 'product'
  | 'game'
  | 'video'
  | 'photo'
  | 'about'
  | 'contact'
  | 'login'
  | 'account'
  | 'network'
  | 'all-network'
  | 'brochure'
  | 'erp'
  | 'join'
  | 'admin';

export interface AuthUser {
  id: number;
  email: string;
  mobile: string;
  role: 'super_admin' | 'admin' | 'regional_manager' | 'distributor' | 'customer';
  full_name: string;
  memberId: number | null;
  memberCode: string | null;
}

export interface RankRow {
  id: number;
  rank_code: string;
  rank_order: number;
  title: string;
  title_bn: string;
  total_bv: number;
  weaker_g1_bv: number;
  stronger_g2_bv: number;
  weaker_g1_label: string;
  stronger_g2_label: string;
  rsa_compensation_text: string;
  rsa_amount_numeric: number;
  is_monthly: number;
  tour_promotions: string;
  tour_promotions_bn: string;
  version: number;
}

export interface RankVerificationFlag {
  flag_key: string;
  title: string;
  description: string;
  is_verified: number;
  admin_notes: string | null;
  updated_at: string;
}

export interface TourItem {
  id: number;
  sort_order: number;
  destination: string;
  destination_bn: string;
  image_url: string;
  rank_eligibility: string;
  required_bv: number;
  duration: string;
  itinerary: string;
  itinerary_bn: string;
  reward_status: string;
  terms: string;
}

export interface ProductItem {
  id: number;
  sku: string;
  name: string;
  name_bn: string;
  category: string;
  description: string;
  description_bn: string;
  image_url: string;
  mrp: number;
  distributor_price: number;
  bv: number;
  stock: number;
  is_active: number;
}

export interface CartItem {
  product: ProductItem;
  quantity: number;
}

export interface VideoTaskItem {
  id: number;
  title: string;
  title_bn: string;
  advertiser: string;
  category: string;
  video_url: string;
  duration_seconds: number;
  views_required_per_bv: number;
  reward_bv_per_view: number;
  is_google_ad: number;
  policy_approved: number;
  is_active: number;
}

export interface BinaryTreeNode {
  id: number;
  memberCode: string;
  fullName: string;
  rankCode: string;
  placementSide: string;
  sponsorCode: string | null;
  individualBv: number;
  group1Bv: number;
  group2Bv: number;
  matchingBv: number;
  carryForwardG1: number;
  carryForwardG2: number;
  leftChild: BinaryTreeNode | null;
  rightChild: BinaryTreeNode | null;
}
