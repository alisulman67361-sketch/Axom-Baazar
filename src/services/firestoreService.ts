import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { INITIAL_ADDRESSES, ORDER_STATUS_META, PRODUCTS } from '../data/catalog';
import {
  Address,
  CustomerRecord,
  Order,
  OrderStatus,
  Product,
  ProductReview,
} from '../types';

function formatTimestampLabel(ts: unknown): string {
  if (ts instanceof Timestamp) {
    return ts.toDate().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }
  return 'Just now';
}

export function sanitizeProductPayload(
  input: Omit<Product, 'reviewCountLabel'> & { createdAt?: unknown },
  isCreate: boolean
) {
  const safeTitle = input.title.trim().slice(0, 140) || 'Untitled Product';
  const safeSub = input.subCategory.trim().slice(0, 60) || 'General';
  const safePrice = Math.max(0, Math.min(10000000, Math.round(Number(input.price) || 0)));
  const safeOrig = Math.max(
    safePrice,
    Math.min(10000000, Math.round(Number(input.originalPrice) || safePrice))
  );
  const safeStock = Math.max(0, Math.min(1000000, Math.floor(Number(input.stock) || 0)));
  const safeRating = Math.max(0, Math.min(5, Number(input.rating) || 4.5));
  const safeReviewCount = Math.max(0, Math.min(1000000, Math.floor(Number(input.reviewCount) || 0)));
  const safeDesc = input.description.trim().slice(0, 1500) || 'ShopEase curated product.';

  const payload: Record<string, unknown> = {
    id: input.id,
    title: safeTitle,
    category: input.category,
    subCategory: safeSub,
    price: safePrice,
    originalPrice: safeOrig,
    stock: safeStock,
    rating: safeRating,
    reviewCount: safeReviewCount,
    description: safeDesc,
    inStock: safeStock > 0,
    isBestDeal: Boolean(input.isBestDeal),
    createdAt: isCreate ? serverTimestamp() : input.createdAt || serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (input.imageUrl && input.imageUrl.trim()) {
    payload.imageUrl = input.imageUrl.trim().slice(0, 500);
  }
  if (input.illustrationKey && input.illustrationKey.trim()) {
    payload.illustrationKey = input.illustrationKey.trim().slice(0, 40);
  }
  if (input.variantLabel && input.variantLabel.trim()) {
    payload.variantLabel = input.variantLabel.trim().slice(0, 40);
  }
  if (input.variants && input.variants.length > 0) {
    payload.variants = input.variants
      .map((v) => v.trim().slice(0, 40))
      .filter(Boolean)
      .slice(0, 12);
  }

  return payload;
}

export function subscribeProducts(
  onUpdate: (products: Product[]) => void
): () => void {
  const path = 'products';
  return onSnapshot(
    collection(db, path),
    (snapshot) => {
      if (snapshot.empty) {
        onUpdate([]);
        return;
      }
      const list: Product[] = snapshot.docs.map((d) => {
        const data = d.data();
        const stock = typeof data.stock === 'number' ? data.stock : 0;
        return {
          id: d.id,
          title: String(data.title || ''),
          category: data.category,
          subCategory: String(data.subCategory || 'General'),
          price: Number(data.price || 0),
          originalPrice: Number(data.originalPrice || 0),
          stock,
          rating: Number(data.rating || 4.5),
          reviewCount: Number(data.reviewCount || 0),
          reviewCountLabel:
            Number(data.reviewCount || 0) > 0
              ? `${Number(data.reviewCount)} reviews`
              : 'New arrival',
          description: String(data.description || ''),
          imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : undefined,
          illustrationKey: data.illustrationKey,
          variants: Array.isArray(data.variants) ? data.variants : undefined,
          variantLabel: typeof data.variantLabel === 'string' ? data.variantLabel : undefined,
          isBestDeal: Boolean(data.isBestDeal),
          inStock: stock > 0 && Boolean(data.inStock ?? true),
        };
      });
      onUpdate(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function seedCatalogToFirestore(): Promise<void> {
  const path = 'products';
  try {
    const batch = writeBatch(db);
    for (const p of PRODUCTS) {
      const ref = doc(db, path, p.id);
      const payload = sanitizeProductPayload(p, true);
      batch.set(ref, payload);
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveProductInFirestore(
  product: Omit<Product, 'reviewCountLabel'>,
  isNew: boolean
): Promise<void> {
  const path = `products/${product.id}`;
  try {
    const ref = doc(db, 'products', product.id);
    if (isNew) {
      const payload = sanitizeProductPayload(product, true);
      await setDoc(ref, payload);
    } else {
      const existingSnap = await getDoc(ref);
      const createdAt = existingSnap.exists() ? existingSnap.data().createdAt : serverTimestamp();
      const payload = sanitizeProductPayload({ ...product, createdAt }, false);
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function adjustProductStock(
  product: Product,
  nextStock: number
): Promise<void> {
  const path = `products/${product.id}`;
  try {
    const ref = doc(db, 'products', product.id);
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const clamped = Math.max(0, Math.min(1000000, Math.floor(nextStock)));
    await updateDoc(ref, {
      stock: clamped,
      inStock: clamped > 0,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProductInFirestore(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeProductReviews(
  productId: string,
  onUpdate: (reviews: ProductReview[]) => void
): () => void {
  const path = `products/${productId}/reviews`;
  const q = query(collection(db, 'products', productId, 'reviews'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const items: ProductReview[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          userId: String(data.userId || ''),
          authorName: String(data.authorName || 'ShopEase Customer'),
          rating: Number(data.rating || 5),
          comment: String(data.comment || ''),
          createdAtLabel: formatTimestampLabel(data.createdAt),
        };
      });
      onUpdate(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function addProductReview(
  productId: string,
  user: User,
  rating: number,
  comment: string
): Promise<void> {
  const reviewId = `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `products/${productId}/reviews/${reviewId}`;
  try {
    await setDoc(doc(db, 'products', productId, 'reviews', reviewId), {
      userId: user.uid,
      authorName: (user.displayName || 'ShopEase Customer').slice(0, 80),
      rating: Math.max(1, Math.min(5, Math.round(rating))),
      comment: comment.trim().slice(0, 800),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function ensureUserProfile(user: User): Promise<{
  addresses: Address[];
  wishlistIds: string[];
}> {
  const userPath = `users/${user.uid}`;
  const privPath = `users/${user.uid}/private/info`;
  try {
    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);
    const safeName = (user.displayName || user.email?.split('@')[0] || 'ShopEase User').slice(0, 80);

    if (!userSnap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName: safeName,
        ...(user.photoURL ? { photoURL: user.photoURL.slice(0, 500) } : {}),
        ordersCount: 0,
        totalSpent: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userRef, {
        displayName: safeName,
        ...(user.photoURL ? { photoURL: user.photoURL.slice(0, 500) } : {}),
        updatedAt: serverTimestamp(),
      });
    }

    const privRef = doc(db, 'users', user.uid, 'private', 'info');
    const privSnap = await getDoc(privRef);
    if (!privSnap.exists()) {
      const defaultAddr: Address = {
        ...INITIAL_ADDRESSES[0],
        name: safeName,
      };
      await setDoc(privRef, {
        email: (user.email || 'user@shopease.in').slice(0, 160),
        phone: defaultAddr.phone,
        addresses: [defaultAddr],
        wishlistIds: [],
        updatedAt: serverTimestamp(),
      });
      return { addresses: [defaultAddr], wishlistIds: [] };
    }

    const data = privSnap.data();
    return {
      addresses: Array.isArray(data.addresses) && data.addresses.length > 0 ? data.addresses : INITIAL_ADDRESSES,
      wishlistIds: Array.isArray(data.wishlistIds) ? data.wishlistIds : [],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${userPath} / ${privPath}`);
  }
}

export async function saveUserPrivateState(
  uid: string,
  email: string,
  addresses: Address[],
  wishlistIds: string[]
): Promise<void> {
  const path = `users/${uid}/private/info`;
  try {
    const boundedAddrs = addresses.slice(0, 10).map((a) => ({
      id: String(a.id).slice(0, 40),
      label: String(a.label).slice(0, 30),
      name: String(a.name).slice(0, 80),
      phone: String(a.phone).slice(0, 30),
      street: String(a.street).slice(0, 140),
      city: String(a.city).slice(0, 60),
      state: String(a.state).slice(0, 60),
      pincode: String(a.pincode).slice(0, 16),
    }));
    await updateDoc(doc(db, 'users', uid, 'private', 'info'), {
      email: email.slice(0, 160),
      addresses: boundedAddrs,
      wishlistIds: wishlistIds.slice(0, 100),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeUserOrders(
  uid: string,
  isAdmin: boolean,
  onUpdate: (orders: Order[]) => void
): () => void {
  const path = 'orders';
  const q = isAdmin
    ? query(collection(db, path), orderBy('createdAt', 'desc'))
    : query(collection(db, path), where('userId', '==', uid), orderBy('createdAt', 'desc'));

  return onSnapshot(
    q,
    (snap) => {
      const list: Order[] = snap.docs.map((d) => {
        const data = d.data();
        const status = (data.status || 'confirmed') as OrderStatus;
        const meta = ORDER_STATUS_META[status] || ORDER_STATUS_META.confirmed;
        return {
          id: d.id,
          orderNumber: String(data.orderNumber || d.id),
          userId: String(data.userId || ''),
          customerName: String(data.customerName || 'Customer'),
          createdAt: formatTimestampLabel(data.createdAt),
          status,
          statusStep: typeof data.statusStep === 'number' ? data.statusStep : meta.step,
          statusLabel: meta.label,
          estimatedDelivery: String(data.estimatedDelivery || meta.estimatedDelivery),
          address: data.address,
          paymentMethod: data.paymentMethod,
          paymentStatus: data.paymentStatus || 'paid',
          paymentLabel: String(data.paymentLabel || ''),
          paymentReference: String(data.paymentReference || ''),
          subtotal: Number(data.subtotal || 0),
          discount: Number(data.discount || 0),
          deliveryFee: Number(data.deliveryFee || 0),
          total: Number(data.total || 0),
          items: Array.isArray(data.items) ? data.items : [],
        };
      });
      onUpdate(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createOrderInFirestore(
  user: User,
  orderInput: Omit<Order, 'id' | 'createdAt' | 'userId'>,
  productsInDb: Product[]
): Promise<Order> {
  const orderId = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `orders/${orderId}`;
  try {
    const cleanAddress: Address = {
      id: String(orderInput.address.id).slice(0, 40),
      label: String(orderInput.address.label).slice(0, 30),
      name: String(orderInput.address.name).slice(0, 80),
      phone: String(orderInput.address.phone).slice(0, 30),
      street: String(orderInput.address.street).slice(0, 140),
      city: String(orderInput.address.city).slice(0, 60),
      state: String(orderInput.address.state).slice(0, 60),
      pincode: String(orderInput.address.pincode).slice(0, 16),
    };

    const cleanItems = orderInput.items.slice(0, 50).map((item) => ({
      productId: item.productId,
      title: item.title.slice(0, 140),
      price: Math.round(item.price),
      quantity: Math.floor(item.quantity),
      ...(item.selectedVariant ? { selectedVariant: item.selectedVariant.slice(0, 40) } : {}),
      ...(item.imageUrl ? { imageUrl: item.imageUrl.slice(0, 500) } : {}),
      ...(item.illustrationKey ? { illustrationKey: item.illustrationKey } : {}),
    }));

    await setDoc(doc(db, 'orders', orderId), {
      orderNumber: orderInput.orderNumber.slice(0, 32),
      userId: user.uid,
      customerName: (cleanAddress.name || user.displayName || 'Customer').slice(0, 80),
      status: 'confirmed',
      statusStep: 0,
      estimatedDelivery: orderInput.estimatedDelivery.slice(0, 80),
      address: cleanAddress,
      paymentMethod: orderInput.paymentMethod,
      paymentStatus: orderInput.paymentStatus,
      paymentLabel: orderInput.paymentLabel.slice(0, 120),
      paymentReference: orderInput.paymentReference.slice(0, 64),
      subtotal: Math.round(orderInput.subtotal),
      discount: Math.round(orderInput.discount),
      deliveryFee: Math.round(orderInput.deliveryFee),
      total: Math.round(orderInput.total),
      items: cleanItems,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Decrement stock for products stored in Firestore
    for (const item of cleanItems) {
      const dbProd = productsInDb.find((p) => p.id === item.productId);
      if (dbProd) {
        const prodRef = doc(db, 'products', item.productId);
        const snap = await getDoc(prodRef);
        if (snap.exists()) {
          const currentStock = Number(snap.data().stock || 0);
          const nextStock = Math.max(0, currentStock - item.quantity);
          if (nextStock < currentStock) {
            await updateDoc(prodRef, {
              stock: nextStock,
              inStock: nextStock > 0,
              updatedAt: serverTimestamp(),
            });
          }
        }
      }
    }

    // Update customer summary counters
    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      const curOrders = Number(userSnap.data().ordersCount || 0);
      const curSpent = Number(userSnap.data().totalSpent || 0);
      await updateDoc(userRef, {
        ordersCount: curOrders + 1,
        totalSpent: curSpent + Math.round(orderInput.total),
        updatedAt: serverTimestamp(),
      });
    }

    return {
      ...orderInput,
      id: orderId,
      userId: user.uid,
      createdAt: 'Just now',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateOrderStatusInFirestore(
  orderId: string,
  nextStatus: OrderStatus
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    const meta = ORDER_STATUS_META[nextStatus];
    await updateDoc(doc(db, 'orders', orderId), {
      status: nextStatus,
      statusStep: meta.step,
      estimatedDelivery: meta.estimatedDelivery,
      ...(nextStatus === 'delivered' ? { paymentStatus: 'paid' } : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAllCustomersForAdmin(): Promise<CustomerRecord[]> {
  const path = 'users';
  try {
    const snap = await getDocs(collection(db, path));
    const records: CustomerRecord[] = [];
    for (const userDoc of snap.docs) {
      const data = userDoc.data();
      let email = 'Hidden';
      let phone = '';
      let addressesCount = 0;
      try {
        const privSnap = await getDoc(doc(db, 'users', userDoc.id, 'private', 'info'));
        if (privSnap.exists()) {
          const pData = privSnap.data();
          email = String(pData.email || '');
          phone = String(pData.phone || '');
          addressesCount = Array.isArray(pData.addresses) ? pData.addresses.length : 0;
        }
      } catch {
        // Skip inaccessible private doc
      }
      records.push({
        uid: userDoc.id,
        displayName: String(data.displayName || 'Customer'),
        email,
        phone,
        photoURL: typeof data.photoURL === 'string' ? data.photoURL : undefined,
        ordersCount: Number(data.ordersCount || 0),
        totalSpent: Number(data.totalSpent || 0),
        addressesCount,
        joinedAt: formatTimestampLabel(data.createdAt),
      });
    }
    return records;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function checkIsAdminUser(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email === 'alisulman67361@gmail.com') return true;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}
