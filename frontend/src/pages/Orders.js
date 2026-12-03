import React, { useState, useEffect } from 'react';
import { orderAPI, paymentAPI } from '../services/api';
import { openRazorpayCheckout } from '../services/razorpay';

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paymentMessage, setPaymentMessage] = useState('');
  const [payingOrderId, setPayingOrderId] = useState(null);

  useEffect(() => {
    const loadOrders = () => orderAPI.getMyOrders()
      .then(res => setOrders(res.data))
      .catch(e => console.error(e))
      .finally(() => setLoading(false));
    loadOrders();
    const refresh = window.setInterval(loadOrders, 5000);
    return () => window.clearInterval(refresh);
  }, []);

  const retryPayment = async (orderId) => {
    setPayingOrderId(orderId);
    setPaymentMessage('');
    try {
      const { data: checkoutOrder } = await paymentAPI.getCheckoutOrder(orderId);
      const { data: order } = await openRazorpayCheckout(checkoutOrder, paymentAPI.verify);
      setPaymentMessage(order.paymentStatus === 'PAID'
        ? `Payment successful for order #${orderId}.`
        : `Payment for order #${orderId} is being confirmed.`);
      const { data } = await orderAPI.getMyOrders();
      setOrders(data);
    } catch (error) {
      setPaymentMessage(error.response?.data?.message || error.message);
    } finally {
      setPayingOrderId(null);
    }
  };

  if (loading) return <p>Loading orders...</p>;

  return (
    <div>
      <h2 className="page-title">📦 My Orders</h2>
      {paymentMessage && <div className="alert alert-success">{paymentMessage}</div>}
      {orders.length === 0 ? (
        <div className="card"><p>No orders yet. Go shop!</p></div>
      ) : (
        orders.map(order => (
          <div key={order.id} className="card">
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem'}}>
              <h3>Order #{order.id}</h3>
              <span className={`status-badge status-${order.status}`}>{order.status}</span>
            </div>
            <p>Payment: {order.paymentStatus || 'NOT_REQUIRED'}</p>
            {['CREATED', 'FAILED'].includes(order.paymentStatus) && (
              <button
                className="btn btn-primary"
                disabled={payingOrderId === order.id}
                onClick={() => retryPayment(order.id)}
              >
                {payingOrderId === order.id ? 'Opening checkout...' : 'Complete payment'}
              </button>
            )}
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
