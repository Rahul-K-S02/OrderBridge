import React, { useState, useEffect } from 'react';
import { orderAPI } from '../services/api';

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderAPI.getMyOrders()
      .then(res => setOrders(res.data))
      .catch(e => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading orders...</p>;

  return (
    <div>
      <h2 className="page-title">📦 My Orders</h2>
      {orders.length === 0 ? (
        <div className="card"><p>No orders yet. Go shop!</p></div>
      ) : (
        orders.map(order => (
          <div key={order.id} className="card">
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem'}}>
              <h3>Order #{order.id}</h3>
              <span className={`status-badge status-${order.status}`}>{order.status}</span>
            </div>
            <p style={{color:'#666', fontSize:'0.85rem', marginBottom:'0.5rem'}}>
              Placed: {new Date(order.createdAt).toLocaleString()}
            </p>
            <table style={{width:'100%', borderCollapse:'collapse', marginTop:'0.5rem'}}>
              <thead>
                <tr style={{background:'#f5f5f5'}}>
                  <th style={{padding:'0.5rem', textAlign:'left'}}>Product</th>
                  <th style={{padding:'0.5rem', textAlign:'right'}}>Qty</th>
                  <th style={{padding:'0.5rem', textAlign:'right'}}>Price</th>
                </tr>
              </thead>
              <tbody>
                {order.items?.map(item => (
                  <tr key={item.id} style={{borderBottom:'1px solid #eee'}}>
                    <td style={{padding:'0.5rem'}}>{item.product?.name}</td>
                    <td style={{padding:'0.5rem', textAlign:'right'}}>{item.quantity}</td>
                    <td style={{padding:'0.5rem', textAlign:'right'}}>₹{(item.price * item.quantity).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{textAlign:'right', fontWeight:'bold', marginTop:'0.5rem', color:'#e94560'}}>
              Total: ₹{order.totalAmount?.toLocaleString()}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
export default Orders;
