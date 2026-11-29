-- WVDH Corporate & Direct Selling ERP SQLite Schema
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS schema_migrations (
  version INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  applied_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  mobile TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('super_admin', 'admin', 'regional_manager', 'distributor', 'customer')),
  full_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'pending')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  member_code TEXT NOT NULL UNIQUE,
  sponsor_member_id INTEGER REFERENCES members(id) ON DELETE SET NULL,
  sponsor_member_code TEXT,
  placement_side TEXT CHECK (placement_side IN ('left', 'right', 'root')),
  parent_member_id INTEGER REFERENCES members(id) ON DELETE SET NULL,
  secret_code_id INTEGER,
  photo_path TEXT,
  father_husband_name TEXT,
  address TEXT,
  city TEXT,
  pin_code TEXT,
  individual_bv REAL NOT NULL DEFAULT 0,
  group1_bv REAL NOT NULL DEFAULT 0,
  group2_bv REAL NOT NULL DEFAULT 0,
  matching_bv REAL NOT NULL DEFAULT 0,
  carry_forward_g1 REAL NOT NULL DEFAULT 0,
  carry_forward_g2 REAL NOT NULL DEFAULT 0,
  lifetime_bv REAL NOT NULL DEFAULT 0,
  current_rank_code TEXT NOT NULL DEFAULT 'R-0',
  kyc_status TEXT NOT NULL DEFAULT 'pending' CHECK (kyc_status IN ('pending', 'approved', 'rejected', 'resubmit')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sponsors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  member_id INTEGER NOT NULL UNIQUE REFERENCES members(id) ON DELETE CASCADE,
  sponsor_member_id INTEGER REFERENCES members(id) ON DELETE SET NULL,
  placement_side TEXT CHECK (placement_side IN ('left', 'right', 'root')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS secret_codes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code_hash TEXT NOT NULL UNIQUE,
  code_prefix TEXT NOT NULL,
  issued_by_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  assigned_to_name TEXT,
  is_used INTEGER NOT NULL DEFAULT 0,
  used_by_member_id INTEGER REFERENCES members(id) ON DELETE SET NULL,
  expires_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sku TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  name_bn TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  description_bn TEXT NOT NULL,
  image_url TEXT,
  mrp REAL NOT NULL,
  distributor_price REAL NOT NULL,
  bv REAL NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_number TEXT NOT NULL UNIQUE,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  member_id INTEGER REFERENCES members(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  city TEXT NOT NULL,
  pin_code TEXT NOT NULL,
  total_mrp REAL NOT NULL,
  total_paid REAL NOT NULL,
  total_bv REAL NOT NULL DEFAULT 0,
  payment_method TEXT NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'verified', 'failed', 'refunded')),
  razorpay_order_id TEXT,
  razorpay_payment_id TEXT,
  delivery_status TEXT NOT NULL DEFAULT 'placed' CHECK (delivery_status IN ('placed', 'packed', 'shipped', 'delivered', 'cancelled')),
  tracking_code TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price REAL NOT NULL,
  unit_mrp REAL NOT NULL,
  unit_bv REAL NOT NULL,
  line_total REAL NOT NULL,
  line_bv REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS bv_transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  source_type TEXT NOT NULL CHECK (source_type IN ('order', 'video', 'admin_adjustment', 'binary_match')),
  reference_id TEXT,
  bv_amount REAL NOT NULL,
  leg TEXT NOT NULL CHECK (leg IN ('individual', 'group1', 'group2')),
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS wallet_transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  wallet_category TEXT NOT NULL CHECK (wallet_category IN (
    'retail_profit',
    'video_rewards',
    'sponsor_bonus',
    'binary_matching',
    'rank_rewards',
    'approved_incentives'
  )),
  tx_type TEXT NOT NULL CHECK (tx_type IN ('credit', 'debit')),
  amount REAL NOT NULL CHECK (amount >= 0),
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'pending', 'withdrawn', 'cancelled')),
  reference_id TEXT UNIQUE,
  description TEXT NOT NULL,
  created_by_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS withdrawal_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  wallet_category TEXT NOT NULL,
  amount REAL NOT NULL CHECK (amount > 0),
  bank_name TEXT,
  account_last4 TEXT,
  ifsc_code TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'paid')),
  admin_notes TEXT,
  bank_reference TEXT,
  processed_by_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  processed_at TEXT
);

CREATE TABLE IF NOT EXISTS binary_networks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  member_id INTEGER NOT NULL UNIQUE REFERENCES members(id) ON DELETE CASCADE,
  left_child_id INTEGER REFERENCES members(id) ON DELETE SET NULL,
  right_child_id INTEGER REFERENCES members(id) ON DELETE SET NULL,
  g1_total_bv REAL NOT NULL DEFAULT 0,
  g2_total_bv REAL NOT NULL DEFAULT 0,
  matched_bv REAL NOT NULL DEFAULT 0,
  carry_forward_g1 REAL NOT NULL DEFAULT 0,
  carry_forward_g2 REAL NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS rank_configuration (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  rank_code TEXT NOT NULL UNIQUE,
  rank_order INTEGER NOT NULL UNIQUE,
  title TEXT NOT NULL,
  title_bn TEXT NOT NULL,
  total_bv INTEGER NOT NULL,
  weaker_g1_bv INTEGER NOT NULL,
  stronger_g2_bv INTEGER NOT NULL,
  weaker_g1_label TEXT NOT NULL,
  stronger_g2_label TEXT NOT NULL,
  rsa_compensation_text TEXT NOT NULL,
  rsa_amount_numeric REAL NOT NULL DEFAULT 0,
  is_monthly INTEGER NOT NULL DEFAULT 0,
  tour_promotions TEXT NOT NULL,
  tour_promotions_bn TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS rank_matrix_audit (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  rank_code TEXT NOT NULL,
  previous_snapshot_json TEXT NOT NULL,
  new_snapshot_json TEXT NOT NULL,
  changed_by_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  changed_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS rank_verification_flags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  flag_key TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  is_verified INTEGER NOT NULL DEFAULT 0,
  verified_by_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  admin_notes TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS rank_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  previous_rank_code TEXT NOT NULL,
  new_rank_code TEXT NOT NULL,
  lifetime_bv_at_upgrade REAL NOT NULL,
  g1_bv REAL NOT NULL,
  g2_bv REAL NOT NULL,
  notes TEXT,
  achieved_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS rewards (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  rank_code TEXT NOT NULL,
  reward_title TEXT NOT NULL,
  reward_type TEXT NOT NULL CHECK (reward_type IN ('cash', 'tour', 'safeguard', 'royalty', 'car_fund', 'house_fund', 'pension', 'kit')),
  amount_or_value TEXT NOT NULL,
  eligibility_status TEXT NOT NULL DEFAULT 'pending_verification' CHECK (eligibility_status IN ('pending_verification', 'eligible', 'approved', 'disbursed')),
  admin_notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tour_information (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sort_order INTEGER NOT NULL UNIQUE,
  destination TEXT NOT NULL,
  destination_bn TEXT NOT NULL,
  image_url TEXT,
  rank_eligibility TEXT NOT NULL,
  required_bv INTEGER NOT NULL,
  duration TEXT NOT NULL,
  itinerary TEXT NOT NULL,
  itinerary_bn TEXT NOT NULL,
  reward_status TEXT NOT NULL DEFAULT 'Pending Policy Verification',
  terms TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS video_tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  title_bn TEXT NOT NULL,
  advertiser TEXT NOT NULL,
  category TEXT NOT NULL,
  video_url TEXT,
  duration_seconds INTEGER NOT NULL,
  views_required_per_bv INTEGER NOT NULL DEFAULT 30000,
  reward_bv_per_view REAL NOT NULL,
  is_google_ad INTEGER NOT NULL DEFAULT 0,
  policy_approved INTEGER NOT NULL DEFAULT 1,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS video_task_completions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  video_task_id INTEGER NOT NULL REFERENCES video_tasks(id) ON DELETE CASCADE,
  member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  watch_duration_seconds INTEGER NOT NULL,
  verified INTEGER NOT NULL DEFAULT 1,
  bv_awarded REAL NOT NULL,
  wallet_credit REAL NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS kyc_documents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  member_id INTEGER NOT NULL UNIQUE REFERENCES members(id) ON DELETE CASCADE,
  pan_masked TEXT,
  pan_encrypted TEXT,
  aadhaar_masked TEXT,
  aadhaar_encrypted TEXT,
  bank_name TEXT,
  account_masked TEXT,
  account_encrypted TEXT,
  ifsc_code TEXT,
  pan_file_path TEXT,
  id_file_path TEXT,
  address_file_path TEXT,
  bank_file_path TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'resubmit')),
  admin_remarks TEXT,
  reviewed_by_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS nominees (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  member_id INTEGER NOT NULL UNIQUE REFERENCES members(id) ON DELETE CASCADE,
  nominee_name TEXT NOT NULL,
  relationship TEXT,
  dob TEXT,
  mobile TEXT,
  id_proof_path TEXT,
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'approved', 'rejected', 'resubmit')),
  safeguard_rank_benefit TEXT,
  admin_remarks TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS support_tickets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ticket_number TEXT NOT NULL UNIQUE,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  mobile TEXT NOT NULL,
  category TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
  admin_reply TEXT,
  replied_by_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS admin_accounts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  department TEXT NOT NULL,
  permissions_json TEXT NOT NULL,
  last_login_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  actor_email TEXT,
  actor_role TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details_json TEXT,
  ip_address TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS website_settings (
  setting_key TEXT PRIMARY KEY,
  setting_value TEXT NOT NULL,
  updated_by_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS game_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  member_id INTEGER REFERENCES members(id) ON DELETE SET NULL,
  game_type TEXT NOT NULL CHECK (game_type IN ('prize_wheel', 'knowledge_quiz', 'direct_selling_quiz')),
  score INTEGER NOT NULL DEFAULT 0,
  outcome_label TEXT NOT NULL,
  reward_status TEXT NOT NULL DEFAULT 'recorded',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token_hash TEXT NOT NULL UNIQUE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  ip_address TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS password_resets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  used INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_members_code ON members(member_code);
CREATE INDEX IF NOT EXISTS idx_members_sponsor ON members(sponsor_member_id);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_bv_tx_member ON bv_transactions(member_id);
CREATE INDEX IF NOT EXISTS idx_wallet_tx_member ON wallet_transactions(member_id);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token_hash);
CREATE INDEX IF NOT EXISTS idx_tickets_number ON support_tickets(ticket_number);
