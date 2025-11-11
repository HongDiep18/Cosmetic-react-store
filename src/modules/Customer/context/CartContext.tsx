import { createContext, useContext, useState, useEffect, ReactNode, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '~/modules/Auth/hooks/useAuth';
import type { CartItem, Product } from '~/types/product';
import { message } from 'antd';

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'cosmetic_cart';

export function CartProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { token } = useAuth();
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    // Load từ localStorage khi component mount
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading cart from localStorage:', error);
    }
    return [];
  });

  // Lưu vào localStorage mỗi khi cartItems thay đổi
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch (error) {
      console.error('Error saving cart to localStorage:', error);
    }
  }, [cartItems]);

  // Xóa giỏ hàng khi người dùng đăng xuất (transition: có token -> không có token)
  const prevTokenRef = useRef<string | null>(token);
  useEffect(() => {
    const prev = prevTokenRef.current;
    if (prev && !token) {
      setCartItems([]);
      try {
        localStorage.removeItem(CART_STORAGE_KEY);
      } catch {
        //
      }
      message.open({
        type: 'success',
        content: 'Đã xóa giỏ hàng sau khi đăng xuất',
        key: 'cart-cleared',
      });
    }
    prevTokenRef.current = token;
  }, [token]);

  const addToCart = (product: Product, quantity = 1) => {
    if (!token) {
      message.open({
        type: 'info',
        content: 'Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng',
        key: 'auth-required',
      });
      navigate('/auth', { replace: false, state: { from: location } });
      return;
    }

    // Tránh side-effect trong hàm cập nhật state (StrictMode có thể gọi 2 lần trong dev)
    const existingItem = cartItems.find((item) => item.Product.ProductID === product.ProductID);

    if (existingItem) {
      const newQuantity = existingItem.Quantity + quantity;
      if (newQuantity > product.Stock) {
        message.open({
          type: 'warning',
          content: `Số lượng vượt quá tồn kho. Còn ${product.Stock} sản phẩm.`,
          key: 'cart-warning',
        });
        return;
      }

      setCartItems((prevItems) =>
        prevItems.map((item) =>
          item.Product.ProductID === product.ProductID ? { ...item, Quantity: newQuantity } : item,
        ),
      );
      message.open({
        type: 'success',
        content: 'Đã cập nhật số lượng sản phẩm trong giỏ hàng',
        key: 'cart-success',
      });
      return;
    }

    if (quantity > product.Stock) {
      message.open({
        type: 'warning',
        content: `Số lượng vượt quá tồn kho. Còn ${product.Stock} sản phẩm.`,
        key: 'cart-warning',
      });
      return;
    }

    setCartItems((prevItems) => [...prevItems, { Product: product, Quantity: quantity }]);
    message.open({
      type: 'success',
      content: 'Đã thêm sản phẩm vào giỏ hàng!',
      key: 'cart-success',
    });
  };

  const removeFromCart = (productId: string) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.Product.ProductID !== productId));
    message.success('Đã xóa sản phẩm khỏi giỏ hàng');
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCartItems((prevItems) => {
      return prevItems.map((item) => {
        if (item.Product.ProductID === productId) {
          if (quantity > item.Product.Stock) {
            message.warning(`Số lượng vượt quá tồn kho. Còn ${item.Product.Stock} sản phẩm.`);
            return item;
          }
          return { ...item, Quantity: quantity };
        }
        return item;
      });
    });
  };

  const clearCart = () => {
    setCartItems([]);
    message.success('Đã xóa tất cả sản phẩm khỏi giỏ hàng');
  };

  const getTotalItems = () => {
    return cartItems.reduce((total, item) => total + item.Quantity, 0);
  };

  const getTotalPrice = () => {
    return cartItems.reduce((total, item) => total + item.Product.Price * item.Quantity, 0);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getTotalItems,
        getTotalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    // Trả về giá trị mặc định thay vì throw error để có thể dùng ngoài CartProvider
    return {
      cartItems: [],
      // eslint-disable-next-line @typescript-eslint/no-empty-function
      addToCart: () => {},
      // eslint-disable-next-line @typescript-eslint/no-empty-function
      removeFromCart: () => {},
      // eslint-disable-next-line @typescript-eslint/no-empty-function
      updateQuantity: () => {},
      // eslint-disable-next-line @typescript-eslint/no-empty-function
      clearCart: () => {},
      getTotalItems: () => 0,
      getTotalPrice: () => 0,
    };
  }
  return context;
}
