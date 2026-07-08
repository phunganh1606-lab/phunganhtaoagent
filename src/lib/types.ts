export type ProductType = "drink" | "digital";
export type OrderStatus = "pending_payment" | "paid" | "cancelled";

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  type: ProductType;
  content_url: string | null;
  is_active: boolean;
  sort_order: number;
}

export interface Order {
  id: string;
  order_code: string;
  user_id: string;
  status: OrderStatus;
  total_amount: number;
  customer_name: string;
  customer_phone: string;
  note: string | null;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
}

export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  is_admin: boolean;
}
