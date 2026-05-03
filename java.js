const { useState, useEffect, useMemo, useRef } = React;

const INITIAL_PRODUCTS = [
    { id: 1, name: "Premium Headphones", price: 199.99, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80", category: "electronics", stock: 10, description: "High-fidelity audio with active noise cancellation and 40-hour battery life." },
    { id: 2, name: "Organic Honey", price: 12.50, image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=500&q=80", category: "groceries", stock: 15, description: "100% pure, raw, and unfiltered organic honey sourced from local wildflower apiaries." },
    { id: 3, name: "Smart Watch", price: 249.99, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80", category: "electronics", stock: 5, description: "Advanced fitness tracking, heart rate monitoring, and seamless smartphone integration." },
    { id: 4, name: "Gourmet Coffee", price: 18.99, image: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=500&q=80", category: "groceries", stock: 20, description: "Small-batch roasted Arabica beans with notes of dark chocolate and toasted hazelnuts." },
    { id: 5, name: "Cotton T-Shirt", price: 25.00, image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&q=80", category: "fashion", stock: 12, description: "Premium 100% organic cotton tee with a modern slim fit and breathable weave." },
    { id: 6, name: "Leather Wallet", price: 45.00, image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=500&q=80", category: "fashion", stock: 8, description: "Handcrafted full-grain leather wallet with RFID protection and minimalist design." },
    { id: 7, name: "Iphone 14 Pro", price: 999.99, image: "https://images.unsplash.com/photo-1663499482523-1c0c1bae4ce1?w=500&q=80", category: "electronics", stock: 10, description: "The ultimate smartphone featuring the Dynamic Island and a 48MP Pro camera system." },
    { id: 8, name: "Running Sneakers", price: 85.00, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80", category: "fashion", stock: 7, description: "Lightweight performance sneakers with ultra-responsive cushioning for long-distance comfort." },
    { id: 9, name: "Mechanical Keyboard", price: 129.99, image: "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=500&q=80", category: "electronics", stock: 6, description: "Tactile mechanical switches with RGB backlighting and durable aircraft-grade aluminum frame." }
];

const App = () => {
    const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('cart')) || []);
    const [users, setUsers] = useState(() => JSON.parse(localStorage.getItem('users')) || []);
    const [currentUser, setCurrentUser] = useState(() => JSON.parse(localStorage.getItem('currentUser')) || null);
    const [activeCategory, setActiveCategory] = useState('all');
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [activeAuthModal, setActiveAuthModal] = useState(null); // 'login', 'register', 'history'
    const [paymentMethod, setPaymentMethod] = useState('visa');
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // Card Details State
    const [cardDetails, setCardDetails] = useState({ name: '', number: '', expiry: '', cvc: '' });

    useEffect(() => { localStorage.setItem('cart', JSON.stringify(cart)); }, [cart]);
    useEffect(() => { localStorage.setItem('users', JSON.stringify(users)); }, [users]);
    useEffect(() => { localStorage.setItem('currentUser', JSON.stringify(currentUser)); }, [currentUser]);

    const products = useMemo(() => {
        return INITIAL_PRODUCTS.map(p => {
            const item = cart.find(i => i.id === p.id);
            return { ...p, currentStock: p.stock - (item?.quantity || 0) };
        });
    }, [cart]);

    const filteredProducts = activeCategory === 'all' ? products : products.filter(p => p.category === activeCategory);
    const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2);

    const addToCart = (id) => {
        const p = products.find(prod => prod.id === id);
        if (p.currentStock <= 0) return;
        setCart(prev => {
            const existing = prev.find(item => item.id === id);
            if (existing) return prev.map(item => item.id === id ? { ...item, quantity: item.quantity + 1 } : item);
            return [...prev, { ...p, quantity: 1 }];
        });
    };

    const updateQuantity = (id, delta) => {
        const p = products.find(prod => prod.id === id);
        if (delta > 0 && p.currentStock <= 0) return alert("No more stock available!");
        setCart(prev => prev.map(item => item.id === id ? { ...item, quantity: item.quantity + delta } : item).filter(item => item.quantity > 0));
    };

    const handleAuth = (type, data) => {
        if (type === 'register') {
            if (users.find(u => u.email === data.email)) return alert("User already exists.");
            const newUser = { id: Date.now(), ...data, orders: [] };
            setUsers([...users, newUser]);
            setCurrentUser(newUser);
            setActiveAuthModal(null);
        } else if (type === 'login') {
            const user = users.find(u => u.email === data.email && u.password === data.password);
            if (user) {
                setCurrentUser(user);
                setActiveAuthModal(null);
            } else alert("Invalid credentials.");
        }
    };

    const handleCheckout = () => {
        if (cart.length === 0) return alert("Cart is empty.");
        if (!currentUser) return setActiveAuthModal('register');

        if (paymentMethod === 'visa') {
            if (!cardDetails.name || cardDetails.number.replace(/\s/g, '').length < 16) return alert("Invalid Visa details.");
        }

        const order = { id: Math.floor(Math.random() * 1000000), date: new Date().toLocaleString(), items: [...cart], total: cartTotal, paymentMethod };
        const updatedUser = { ...currentUser, orders: [order, ...(currentUser.orders || [])] };
        
        setUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
        setCurrentUser(updatedUser);
        setCart([]);
        setIsCartOpen(false);
        alert(`Success! Payment via ${paymentMethod.toUpperCase()}`);
    };

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.error(`Error enabling full-screen: ${err.message}`);
            });
        } else {
            document.exitFullscreen();
        }
    };

    return (
        <>
            <header>
                <nav>
                    <div className="logo">Rakk Store</div>
                    <ul className={`nav-links ${isMobileMenuOpen ? 'nav-active' : ''}`}>
                        <li><a href="#" className="active">Home</a></li>
                        <li><a href="#">Shop</a></li>
                        <li><a href="#">Categories</a></li>
                        <li><a href="#contact">Support</a></li>
                    </ul>
                    <div className="nav-right">
                        <button className="nav-btn btn-secondary" onClick={toggleFullscreen} title="Toggle Fullscreen" style={{fontSize: '1.2rem', padding: '0.4rem 0.8rem'}}>
                            ⛶
                        </button>
                        <div id="auth-status">
                            {currentUser ? (
                                <>
                                    <span className="nav-user">Hi, {currentUser.name}</span>
                                    <button className="nav-btn btn-secondary" onClick={() => setActiveAuthModal('history')}>History</button>
                                    <button className="nav-btn btn-danger" onClick={() => setCurrentUser(null)}>Logout</button>
                                </>
                            ) : (
                                <>
                                    <button className="nav-btn btn-login" onClick={() => setActiveAuthModal('login')}>Login</button>
                                    <button className="nav-btn btn-signup" onClick={() => setActiveAuthModal('register')}>Sign Up</button>
                                </>
                            )}
                        </div>
                        <div className="cart-icon" onClick={() => setIsCartOpen(true)}>
                            🛒 <span id="cart-count">{cartCount}</span>
                        </div>
                        <div className={`menu-toggle ${isMobileMenuOpen ? 'toggle' : ''}`} onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                            <span className="bar"></span><span className="bar"></span><span className="bar"></span>
                        </div>
                    </div>
                </nav>
            </header>

            <main>
                <section className="hero">
                    <h1>New Arrivals</h1>
                    <p>Check out our latest collection.</p>
                </section>

                <div className="category-filter">
                    {['all', 'electronics', 'groceries', 'fashion'].map(cat => (
                        <button key={cat} className={`filter-btn ${activeCategory === cat ? 'active' : ''}`} onClick={() => setActiveCategory(cat)}>
                            {cat.charAt(0).toUpperCase() + cat.slice(1)}
                        </button>
                    ))}
                </div>

                <section className="product-grid">
                    {filteredProducts.map(p => (
                        <div key={p.id} className="product-card">
                            <span className="category-badge">{p.category}</span>
                            <img src={p.image} alt={p.name} onClick={() => setSelectedProduct(p)} style={{ cursor: 'pointer' }} />
                            <h3 onClick={() => setSelectedProduct(p)} style={{ cursor: 'pointer' }}>{p.name}</h3>
                            <p className="price">${p.price}</p>
                            <p className={`stock-info ${p.currentStock < 5 ? 'low-stock' : ''}`}>{p.currentStock > 0 ? `Stock: ${p.currentStock}` : 'Out of Stock'}</p>
                            <button className="add-to-cart" onClick={() => addToCart(p.id)} disabled={p.currentStock <= 0}>
                                {p.currentStock > 0 ? 'Add to Cart' : 'Sold Out'}
                            </button>
                        </div>
                    ))}
                </section>

                <section id="contact" className="contact-section">
                    <h2>Contact Us</h2>
                    <div className="contact-container">
                        <a href="https://t.me/@seakvirak" target="_blank" className="contact-item"><span>✈️</span> Telegram</a>
                        <a href="https://www.facebook.com/share/1CXey4BToE/?mibextid=wwXIfr" target="_blank" className="contact-item"><span>📘</span> Facebook</a>
                        <a href="tel:+85569364343" className="contact-item"><span>📞</span> +855 69 364 343</a>
                    </div>
                </section>
            </main>

            {/* Product Modal */}
            {selectedProduct && (
                <>
                    <div className="modal-overlay active" onClick={() => setSelectedProduct(null)}></div>
                    <div className="product-modal active">
                        <button className="close-btn" onClick={() => setSelectedProduct(null)}>&times;</button>
                        <div className="modal-grid">
                            <div className="modal-img-container"><img src={selectedProduct.image} alt={selectedProduct.name} /></div>
                            <div className="modal-info-container">
                                <span className="category-badge">{selectedProduct.category}</span>
                                <h2>{selectedProduct.name}</h2>
                                <p className="modal-price">${selectedProduct.price}</p>
                                <p className="modal-description">{selectedProduct.description}</p>
                                <p className={`stock-info ${selectedProduct.currentStock < 5 ? 'low-stock' : ''}`}>Availability: {selectedProduct.currentStock} units</p>
                                <button className="add-to-cart" onClick={() => { addToCart(selectedProduct.id); setSelectedProduct(null); }} disabled={selectedProduct.currentStock <= 0}>Add to Cart</button>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {/* Auth Modals */}
            {activeAuthModal && (
                <>
                    <div className="modal-overlay active" onClick={() => setActiveAuthModal(null)}></div>
                    <div className="product-modal active">
                        <button className="close-btn" onClick={() => setActiveAuthModal(null)}>&times;</button>
                        {activeAuthModal === 'login' && (
                            <form onSubmit={(e) => { e.preventDefault(); handleAuth('login', { email: e.target[0].value, password: e.target[1].value }); }}>
                                <h2>Welcome Back</h2>
                                <input type="email" placeholder="Email" required className="auth-input" style={{width: '100%', marginBottom: '10px', padding: '10px'}} />
                                <input type="password" placeholder="Password" required className="auth-input" style={{width: '100%', marginBottom: '10px', padding: '10px'}} />
                                <button type="submit" className="add-to-cart">Login</button>
                            </form>
                        )}
                        {activeAuthModal === 'register' && (
                            <form onSubmit={(e) => { e.preventDefault(); handleAuth('register', { name: e.target[0].value, email: e.target[1].value, password: e.target[2].value }); }}>
                                <h2>Create Account</h2>
                                <input type="text" placeholder="Name" required className="auth-input" style={{width: '100%', marginBottom: '10px', padding: '10px'}} />
                                <input type="email" placeholder="Email" required className="auth-input" style={{width: '100%', marginBottom: '10px', padding: '10px'}} />
                                <input type="password" placeholder="Password" required className="auth-input" style={{width: '100%', marginBottom: '10px', padding: '10px'}} />
                                <button type="submit" className="add-to-cart">Sign Up</button>
                            </form>
                        )}
                        {activeAuthModal === 'history' && (
                            <div className="history-modal-content">
                                <h2>Purchase History</h2>
                                <div id="history-content">
                                    {currentUser?.orders?.length > 0 ? currentUser.orders.map(order => (
                                        <div key={order.id} className="history-item">
                                            <div className="history-header"><span>📅 {order.date}</span><span>#{order.id}</span></div>
                                            <div className="order-details">
                                                {order.items.map(item => <div key={item.id}>{item.name} x{item.quantity}</div>)}
                                            </div>
                                            <div className="history-footer"><strong>Total: ${order.total}</strong></div>
                                        </div>
                                    )) : <p>No orders yet.</p>}
                                </div>
                            </div>
                        )}
                    </div>
                </>
            )}

            {/* Cart Sidebar */}
            <div className={`cart-overlay ${isCartOpen ? 'active' : ''}`} onClick={() => setIsCartOpen(false)}></div>
            <aside className={`sidebar ${isCartOpen ? 'active' : ''}`}>
                <div className="sidebar-header"><h2>Your Cart</h2><button onClick={() => setIsCartOpen(false)}>&times;</button></div>
                <div id="cart-items">
                    {cart.length > 0 ? cart.map(item => (
                        <div key={item.id} className="cart-item reveal">
                            <img src={item.image} alt={item.name} />
                            <div className="cart-item-info"><h4>{item.name}</h4><p>${item.price}</p></div>
                            <div className="qty-controls">
                                <button className="qty-btn" onClick={() => updateQuantity(item.id, -1)}>-</button>
                                <span>{item.quantity}</span>
                                <button className="qty-btn" onClick={() => updateQuantity(item.id, 1)}>+</button>
                            </div>
                        </div>
                    )) : <div className="empty-cart-msg">🛍️ Your cart is empty</div>}
                </div>
                
                <div className="payment-section">
                    <h3>Payment Method</h3>
                    <div className="payment-methods">
                        <div className={`payment-option ${paymentMethod === 'visa' ? 'active' : ''}`} onClick={() => setPaymentMethod('visa')}><span>💳</span> Visa</div>
                        <div className={`payment-option ${paymentMethod === 'khqr' ? 'active' : ''}`} onClick={() => setPaymentMethod('khqr')}><span>🇰🇭</span> KHQR</div>
                    </div>
                </div>

                {paymentMethod === 'visa' && (
                    <div className="visa-details active">
                        <input type="text" placeholder="Cardholder Name" value={cardDetails.name} onChange={e => setCardDetails({...cardDetails, name: e.target.value})} />
                        <input type="text" placeholder="Card Number" value={cardDetails.number} onChange={e => {
                            let v = e.target.value.replace(/\D/g, '').match(/.{1,4}/g)?.join(' ') || '';
                            setCardDetails({...cardDetails, number: v.substring(0, 19)});
                        }} />
                    </div>
                )}

                <div className="cart-footer">
                    <div className="total-row"><span>Subtotal</span><span>${cartTotal}</span></div>
                    <button className="checkout-btn" onClick={handleCheckout}>Checkout</button>
                </div>
            </aside>
        </>
    );
};

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
