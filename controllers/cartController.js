const Cart = require('../models/Cart');
const CartItem = require('../models/CartItem');
const Product = require('../models/Product');

// 🧠 Helper: fetch cart data (no res.json)
const fetchCartData = async (userId) => {
  const cart = await Cart.findOne({ where: { userId } }) || await Cart.create({ userId });

  const cartWithItems = await Cart.findOne({
    where: { id: cart.id },
    include: [
      {
        model: CartItem,
        as: 'items',
        include: [
          {
            model: Product,
            as: 'Product',
          },
        ],
      },
    ],
  });

  let subtotal = 0;
    const items = cartWithItems.items.map(item => {
    const price = parseFloat(item.Product.price);
    const itemTotal = price * item.quantity;
    subtotal += itemTotal;
    return {
        id: item.id,
        quantity: item.quantity,
        selectedSize: item.selectedSize,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        cartId: item.cartId,
        productId: item.productId,
        itemTotal,
        Product: item.Product, // keep the included product
    };
    });

  return {
    id: cartWithItems.id,
    items,
    subtotal: subtotal.toFixed(2),
  };
};

// ✅ GET CART
const getCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const cartData = await fetchCartData(userId);
    res.json({ cart: cartData });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching cart' });
  }
};

// ✅ ADD TO CART
const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1, selectedSize } = req.body;
    const userId = req.user.id;

    if (!productId || !selectedSize || quantity < 1) {
      return res.status(400).json({ error: 'Product ID, selected size, and quantity required' });
    }

    const product = await Product.findByPk(productId);
    if (!product || product.stock < quantity) {
      return res.status(400).json({ error: 'Product not found or insufficient stock' });
    }

    const sizes = product.availableSizes;
    if (!sizes || !(selectedSize in sizes)) {
      return res.status(400).json({ error: 'Invalid selected size for this product' });
    }

    // Find or create cart
    let cart = await Cart.findOne({ where: { userId } });
    if (!cart) cart = await Cart.create({ userId });

    // Add or update cart item
    let cartItem = await CartItem.findOne({
      where: { cartId: cart.id, productId, selectedSize },
    });

    if (cartItem) {
      cartItem.quantity += quantity;
      await cartItem.save();
    } else {
      cartItem = await CartItem.create({
        cartId: cart.id,
        productId,
        quantity,
        selectedSize,
      });
    }

    // Reload cartItem with Product included
    await cartItem.reload({
      include: [{ model: Product, as: 'Product' }],
    });

    const itemTotal = parseFloat(cartItem.Product.price) * cartItem.quantity;

    res.status(201).json({
      message: 'Item added to cart',
      item: {
        id: cartItem.id,
        quantity: cartItem.quantity,
        selectedSize: cartItem.selectedSize,
        cartId: cartItem.cartId,
        productId: cartItem.productId,
        itemTotal,
        Product: cartItem.Product,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error adding to cart' });
  }
};

// ✅ UPDATE CART ITEM
const updateCartItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;
    const userId = req.user.id;

    if (!quantity || quantity < 1) {
      return res.status(400).json({ error: 'Valid quantity required' });
    }

    const cartItem = await CartItem.findOne({
      where: { id: itemId },
      include: [{ model: Cart, where: { userId } }],
    });

    if (!cartItem) return res.status(404).json({ error: 'Cart item not found' });

    const product = await Product.findByPk(cartItem.productId);
    if (product.stock < quantity) {
      return res.status(400).json({ error: 'Insufficient stock' });
    }

    cartItem.quantity = quantity;
    await cartItem.save();

    // Reload cartItem with associated Product
    await cartItem.reload({
      include: [{ model: Product, as: 'Product' }],
    });

    const itemTotal = parseFloat(cartItem.Product.price) * cartItem.quantity;

    res.json({
      message: 'Cart item updated',
      item: {
        id: cartItem.id,
        quantity: cartItem.quantity,
        selectedSize: cartItem.selectedSize,
        cartId: cartItem.cartId,
        productId: cartItem.productId,
        itemTotal,
        Product: cartItem.Product,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error updating cart' });
  }
};

// ✅ REMOVE FROM CART
const removeFromCart = async (req, res) => {
  try {
    const { itemId } = req.params;
    const userId = req.user.id;

    const cartItem = await CartItem.findOne({
      where: { id: itemId },
      include: [
        { model: Cart, where: { userId } },
        { model: Product, as: 'Product' } // include product details
      ],
    });

    if (!cartItem) return res.status(404).json({ error: 'Cart item not found' });

    const itemTotal = parseFloat(cartItem.Product.price) * cartItem.quantity;

    // Keep data before deletion
    const removedItem = {
      id: cartItem.id,
      quantity: cartItem.quantity,
      selectedSize: cartItem.selectedSize,
      cartId: cartItem.cartId,
      productId: cartItem.productId,
      itemTotal,
      Product: cartItem.Product,
    };

    await cartItem.destroy();

    res.json({
      message: 'Item removed from cart',
      item: removedItem,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error removing from cart' });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
};