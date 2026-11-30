export type CategoryId =
  | 'fashion'
  | 'electronics'
  | 'home'
  | 'beauty'
  | 'sports'
  | 'books'
  | 'footwear'
  | 'accessories';

export type ViewName =
  | 'home'
  | 'categories'
  | 'catalog'
  | 'product'
  | 'cart'
  | 'checkout'
  | 'order-placed'
  | 'order-tracking'
  | 'wishlist'
  | 'profile'
  | 'auth'
  | 'admin';

export type OrderStatus =
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  shortName: string;
  tintLight: string;
  tintDark: string;
  subFilters: string[];
}

export interface Product {
  id: string;
  title: string;
  category: CategoryId;
  subCategory: string;
  price: number;
  originalPrice: number;
  stock: number;
  rating: number;
  reviewCount: number;
  reviewCountLabel?: string;
  description: string;
  imageUrl?: string;
  illustrationKey?:
    | 'hoodie'
    | 'sofa'
    | 'serum'
    | 'football'
    | 'book'
    | 'sunglasses'
    | 'tote'
    | 'lamp'
    | 'earbuds'
    | 'racket'
    | 'jacket'
    | 'sneaker_blue';
  variants?: string[];
  variantLabel?: string;
  isBestDeal?: boolean;
  inStock: boolean;
}

export interface ProductReview {
  id: string;
  userId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAtLabel: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  selectedVariant?: string;
}

export interface Address {
  id: string;
  name: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  label: string;
}

export type PaymentMethodId = 'upi' | 'card' | 'cod';

export interface OrderItemSnapshot {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  selectedVariant?: string;
  imageUrl?: string;
  illustrationKey?: Product['illustrationKey'];
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  createdAt: string;
  status: OrderStatus;
  statusStep: number; // 0: Confirmed, 1: Packed, 2: Shipped, 3: Out for Delivery, 4: Delivered
  statusLabel: string;
  estimatedDelivery: string;
  address: Address;
  paymentMethod: PaymentMethodId;
  paymentStatus: 'paid' | 'pending_cod';
  paymentLabel: string;
  paymentReference: string;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  items: OrderItemSnapshot[];
}

export interface CustomerRecord {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  photoURL?: string;
  ordersCount: number;
  totalSpent: number;
  addressesCount: number;
  joinedAt: string;
}
