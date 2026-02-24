import { useState } from 'react'

export type CartItem = {
  id: number
  name: string
  price: number
  quantity: number
}

export function useCart() {
  const [cart, setCart] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(false)

  const addToCart = (product: {
    id: number
    name: string
    price: string
  }) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id)

      if (existing) {
        return prev.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }

      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: parseFloat(product.price),
          quantity: 1
        }
      ]
    })
  }

  const removeFromCart = (id: number) => {
    setCart(prev => prev.filter(item => item.id !== id))
  }

  const clearCart = () => {
    setCart([])
  }

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  return {
    cart,
    loading,
    setLoading,
    addToCart,
    removeFromCart,
    clearCart,
    total
  }
}
