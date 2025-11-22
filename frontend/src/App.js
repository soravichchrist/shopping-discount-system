import React, { useState, useEffect } from 'react';
import './App.css';
import { getProducts, getCampaigns, calculateDiscount } from './api';

function App() {
  
  //Backend
  const [products, setProducts] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  
  const [cart, setCart] = useState([]);
  const [selectedCampaigns, setSelectedCampaigns] = useState([]);
  const [points, setPoints] = useState();
  const [customer_points, setCustomerPoints] = useState(998);
  
  const [result, setResult] = useState(null);
  
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const loadData = async () => {
      try {
        console.log("📍 Loading data from Backend...");
        
        //เรียกBackend API พร้อมกัน
        const [productsRes, campaignsRes] = await Promise.all([
          getProducts(),
          getCampaigns()
        ]);
        
        if (productsRes.success) {
          setProducts(productsRes.data);
          console.log(`✓ Loaded ${productsRes.data.length} products`);
        }
        
        if (campaignsRes.success) {
          setCampaigns(campaignsRes.data);
          console.log(`✓ Loaded ${campaignsRes.data.length} campaigns`);
        }
        
      } catch (error) {
        console.error("❌ Error loading data:", error);
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, []);

  //Functions
  
  //เพิ่มสินค้าเข้าตะกร้า
  const addToCart = (product) => {
    console.log(`🛒 Added: ${product.name}`);
    
    setCart(prev => {
      const found = prev.find(item => item.id === product.id);
      
      if (found) {
        // เพิ่ม qty
        return prev.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        // สินค้าใหม่
        return [...prev, {
          id: product.id,
          name: product.name,
          price: product.price,
          category_name: product.category_name,
          quantity: 1
        }];
      }
    });
    
    setResult(null);
  };
  
  //ลบสินค้าจากตะกร้า
  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(item => item.id !== productId));
    setResult(null);
  };
  
  //เปลี่ยนจำนวนสินค้า
  const updateQuantity = (productId, qty) => {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    
    setCart(prev =>
      prev.map(item =>
        item.id === productId ? { ...item, quantity: qty } : item
      )
    );
    setResult(null);
  };
  
  //เลือก/ยกเลิกคูปอง
  const toggleCampaign = (campaign) => {
    console.log(`🎟 Toggled: ${campaign.name}`);
    
    setSelectedCampaigns(prev => {
      const found = prev.find(c => c.id === campaign.id);
      
      if (found) {
        //ยกเลิกการเลือก
        return prev.filter(c => c.id !== campaign.id);
      } else {
        //เลือกคูปอง
        if (campaign.category === "coupon") {
          const nonCoupons = prev.filter(c => c.category !== "coupon");
          return [...nonCoupons, campaign];
        } else {
          //OnTop/Seasonal: เพิ่ม
          return [...prev, campaign];
        }
      }
    });
    
    setResult(null);
  };
  
  //คำนวณส่วนลด
  const handleCalculate = async () => {
    if (cart.length === 0) {
      alert("⚠️ กรุณาเพิ่มสินค้า");
      return;
    }
    
    try {
      console.log("🧮 Calculating...");
      const res = await calculateDiscount(cart, selectedCampaigns, points);
      
      if (res.success) {
        setResult(res.data);
      } else {
        alert("❌ คำนวณไม่สำเร็จ");
      }
    } catch (error) {
      alert(`❌ Error: ${error.message}`);
    }
  };
  
  //คำนวณยอดรวม
  const getSubtotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };
  
  //เช็คคูปองถูกเลือกไหม
  const isCampaignSelected = (campaign) => {
    return selectedCampaigns.some(c => c.id === campaign.id);
  };

  
  if (loading) {
    return <div className="loading">⏳ กำลังโหลด...</div>;
  }

  return (
    <div className="app">
      <header className="header">
        <h1>🛍️ Shopping Cart</h1>
      </header>

      <div className="container">
        <section className="section">
          <h2>📦 สินค้า</h2>
          <div className="grid">
            {products.map(product => (
              <div key={product.id} className="card">
                <h3>{product.name}</h3>
                <p className="category">{product.category_name}</p>
                <p className="price">฿{parseFloat(product.price).toFixed(2)}</p>
                <button onClick={() => addToCart(product)}>
                  เพิ่มในตะกร้า
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="section">
          <h2>🛒 ตะกร้า ({cart.length})</h2>
          
          {cart.length === 0 ? (
            <p className="empty">ยังไม่มีสินค้า</p>
          ) : (
            <>
              {cart.map(item => (
                <div key={item.id} className="cart-item">
                  <div className="item-info">
                    <strong>{item.name}</strong>
                    <p>฿{item.price} × {item.quantity}</p>
                  </div>
                  
                  <div className="item-controls">
                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>
                      −
                    </button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                      +
                    </button>
                    <button className="btn-delete" onClick={() => removeFromCart(item.id)}>
                      🗑
                    </button>
                  </div>
                </div>
              ))}

      {result && (
        <section className="section result">
          <h2>📊 ราคาสินค้าทั้งหมด</h2>
          <div className="result-box">
            <div className="result-row">
              <span>ยอดรวม:</span>
              <strong>฿{parseFloat(result.subtotal).toFixed(2)}</strong>
            </div>

            {result.applied_campaigns.map((c, i) => (
              <div key={i} className="result-row discount">
                <span>{c.name}</span>
                <span>-฿{parseFloat(c.discount).toFixed(2)}</span>
              </div>
            ))}

            <div className="result-row final">
              <span>ยอดชำระ:</span>
              <strong>฿{parseFloat(result.final_total).toFixed(2)}</strong>
            </div>
          </div>
        </section>
      )}
            </>
          )}
        </section>
      </div>

      {cart.length > 0 && (
        <section className="section campaigns-section">
          <h2>🎟️ คูปองส่วนลด</h2>
          <h3>💎 คะแนนสะสมที่มี: {customer_points}</h3>

          <h3>🎫 Coupon</h3>
          <div className="grid">
            {campaigns
              .filter(c => c.category === "coupon")
              .map(campaign => (
                <div
                  key={campaign.id}
                  className={`campaign-card ${isCampaignSelected(campaign) ? 'selected' : ''}`}
                  onClick={() => toggleCampaign(campaign)}
                >
                  <strong>{campaign.name}</strong>
                  <p>
                    {campaign.type === "fixed"
                      ? `ลด ฿${campaign.value}`
                      : `ลด ${campaign.value}%`
                    }
                  </p>
                </div>
              ))}
          </div>

          <h3>➕ OnTop</h3>
          <div className="grid">
            {campaigns
              .filter(c => c.category === "ontop")
              .map(campaign => (
                <div
                  key={campaign.id}
                  className={`campaign-card ${isCampaignSelected(campaign) ? 'selected' : ''}`}
                  onClick={() => toggleCampaign(campaign)}
                >
                  <strong>{campaign.name}</strong>
                  <p>{campaign.type === "category" ? `ลด ${campaign.value}%` : "ใช้คะแนน"}</p>
                </div>
              ))}
          </div>

          <h3>🎃 Seasonal</h3>
          <div className="grid">
            {campaigns
              .filter(c => c.category === "seasonal")
              .map(campaign => (
                <div
                  key={campaign.id}
                  className={`campaign-card ${isCampaignSelected(campaign) ? 'selected' : ''}`}
                  onClick={() => toggleCampaign(campaign)}
                >
                  <strong>{campaign.name}</strong>
                  <p>ลด ฿{campaign.value}</p>
                </div>
              ))}
          </div>

          <div className="points">
            <label>
              💎 คะแนนสะสมที่ใช้:
              <input
                type="number"
                min="0"
                value={points}
                onChange={e => setPoints(Math.max(0, parseInt(e.target.value) || 0))}
              />
            </label>
          </div>

          <button className="btn-calculate" onClick={handleCalculate}>
            🧮 คำนวณส่วนลด
          </button>
        </section>
      )}

    </div>
  );
}

export default App;