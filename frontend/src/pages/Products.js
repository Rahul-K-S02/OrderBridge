import React, { useState, useEffect } from 'react';
import { productAPI, paymentAPI, recommendAPI } from '../services/api';
import { openRazorpayCheckout } from '../services/razorpay';

function Products({ user }) {
  const [products, setProducts] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [paying, setPaying] = useState(false);

  const categories = ['electronics', 'sports', 'books', 'home'];

  useEffect(() => {
    loadProducts();
    loadRecommendations('electronics');
  }, []);

  const loadProducts = async () => {
    try {
      const res = await productAPI.getAll();
      setProducts(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const loadRecommendations = async (cat) => {
    try {
      const res = await recommendAPI.byCategory(cat);
      setRecommendations(res.data.recommendations || []);
    } catch (e) { console.error(e); }
  };

  const handleSearch = async () => {
    if (!search.trim()) { loadProducts(); return; }
    try {
      const res = await productAPI.search(search);
      setProducts(res.data);
    } catch (e) { console.error(e); }
  };

  const handleCategoryFilter = async (cat) => {
    setCategory(cat);
    try {
      if (cat) {
        const res = await productAPI.getByCategory(cat);
        setProducts(res.data);
        loadRecommendations(cat);
      } else { loadProducts(); }
    } catch (e) { console.error(e); }
  };

  const addToCart = (product) => {
    const existing = cart.find(i => i.productId === product.id);
    if (existing) {
      setCart(cart.map(i => i.productId === product.id ? {...i, quantity: i.quantity + 1} : i));
    } else {
      setCart([...cart, { productId: product.id, name: product.name, price: product.price, quantity: 1 }]);
    }
    setMessage(`✅ ${product.name} added to cart!`);
    setTimeout(() => setMessage(''), 2000);
  };

  const placeOrder = async () => {
    if (!user) { setMessage('⚠️ Please login to place an order'); return; }
    if (cart.length === 0) { setMessage('⚠️ Cart is empty'); return; }
    setPaying(true);
    try {
      const { data: checkoutOrder } = await paymentAPI.createCheckoutOrder({
        items: cart.map(i => ({ productId: i.productId, quantity: i.quantity })),
      });
      const { data: order } = await openRazorpayCheckout(checkoutOrder, paymentAPI.verify);
      setCart([]);
      setMessage(order.paymentStatus === 'PAID'
        ? '🎉 Payment successful and order confirmed!'
        : 'Payment received; order confirmation is pending. Check My Orders for updates.');
      loadProducts();
    } catch (e) {
      setMessage('❌ Failed to place order: ' + (e.response?.data?.message || e.message));
    } finally {
      setPaying(false);
    }
    setTimeout(() => setMessage(''), 3000);
  };

  const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <div>
      {message && <div className={`alert ${message.includes('❌') || message.includes('⚠️') ? 'alert-error' : 'alert-success'}`}>{message}</div>}

      {/* Recommendations */}
      <div className="recommend-section">
        <h3>🤖 AI Recommendations — {category || 'Electronics'}</h3>
        <div style={{display:'flex', gap:'0.5rem', marginBottom:'1rem', flexWrap:'wrap'}}>
          {categories.map(c => (
            <button key={c} className="btn btn-primary" style={{textTransform:'capitalize'}}
              onClick={() => loadRecommendations(c)}>{c}</button>
          ))}
        </div>
        <div className="grid">
          {recommendations.slice(0,3).map(p => (
            <div key={p.id} className="product-card" style={{border:'2px solid #e94560'}}>
              <span className="category-badge">⭐ Recommended</span>
              <h3>{p.name}</h3>
              <div className="product-price">₹{p.price?.toLocaleString()}</div>
              <button className="btn btn-primary" onClick={() => addToCart({...p, id: p.id})}>Add to Cart</button>
            </div>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="search-bar">
        <input placeholder="Search products..." value={search}
          onChange={e => setSearch(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()} />
        <button className="btn btn-primary" onClick={handleSearch}>Search</button>
        <button className="btn" style={{background:'#6c757d',color:'white'}} onClick={() => { setSearch(''); setCategory(''); loadProducts(); }}>Reset</button>
      </div>

      {/* Category Filter */}
      <div style={{marginBottom:'1.5rem', display:'flex', gap:'0.5rem', flexWrap:'wrap'}}>
        <button className={`btn ${!category ? 'btn-primary' : ''}`} style={!category ? {} : {background:'#ddd'}} onClick={() => handleCategoryFilter('')}>All</button>
        {categories.map(c => (
          <button key={c} className={`btn ${category === c ? 'btn-primary' : ''}`}
            style={category !== c ? {background:'#ddd'} : {textTransform:'capitalize'}}
            onClick={() => handleCategoryFilter(c)}>{c}</button>
        ))}
      </div>

      <div style={{display:'flex', gap:'2rem', alignItems:'flex-start'}}>
        {/* Products Grid */}
        <div style={{flex:1}}>
          <h2 className="page-title">🛍️ Products ({products.length})</h2>
          {loading ? <p>Loading products...</p> : (
            <div className="grid">
              {products.map(p => (
                <div key={p.id} className="product-card">
                  <span className="category-badge">{p.category}</span>
                  <h3>{p.name}</h3>
                  <p style={{color:'#666', fontSize:'0.9rem', margin:'0.5rem 0'}}>{p.description}</p>
                  <div className="product-price">₹{p.price?.toLocaleString()}</div>
                  <p style={{color: p.stock > 0 ? '#28a745' : '#dc3545', fontSize:'0.85rem', marginBottom:'0.8rem'}}>
                    {p.stock > 0 ? `In Stock (${p.stock})` : 'Out of Stock'}
                  </p>
                  <button className="btn btn-primary" disabled={p.stock === 0}
                    onClick={() => addToCart(p)}>Add to Cart</button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cart */}
        <div style={{width:'280px', background:'white', borderRadius:'8px', padding:'1.5rem', boxShadow:'0 2px 8px rgba(0,0,0,0.1)', position:'sticky', top:'1rem'}}>
          <h3 style={{marginBottom:'1rem', color:'#1a1a2e'}}>🛒 Cart ({cart.length})</h3>
          {cart.length === 0 ? <p style={{color:'#999'}}>Cart is empty</p> : (
            <>
              {cart.map((item, i) => (
                <div key={i} style={{display:'flex', justifyContent:'space-between', marginBottom:'0.5rem', fontSize:'0.9rem'}}>
                  <span>{item.name} x{item.quantity}</span>
                  <span>₹{(item.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
              <hr style={{margin:'1rem 0'}} />
              <div style={{fontWeight:'bold', marginBottom:'1rem'}}>Total: ₹{total.toLocaleString()}</div>
              {user ? (
                <button className="btn btn-success" style={{width:'100%'}} onClick={placeOrder} disabled={paying}>
                  {paying ? 'Opening secure checkout...' : 'Pay with Razorpay'}
                </button>
              ) : (
                <p style={{color:'#e94560', fontSize:'0.85rem'}}>Login to place order</p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
export default Products;
