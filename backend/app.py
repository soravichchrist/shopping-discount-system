from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector
import os
from dotenv import load_dotenv

#Config
load_dotenv()

DB_CONFIG = {
    "host": os.getenv("DB_HOST"),
    "user": os.getenv("DB_USER"),
    "password": os.getenv("DB_PASSWORD"),
    "database": os.getenv("DB_NAME")
}

print("=" * 60)
print("📋 Database Config:")
print(f"   Host: {DB_CONFIG['host']}")
print(f"   User: {DB_CONFIG['user']}")
print(f"   Database: {DB_CONFIG['database']}")
print("=" * 60)

#Flask setup
app = Flask(__name__)
CORS(app) 

#Database connection
def get_db_connection():
    """
    🔌 สร้างการเชื่อมต่อ Database
    
    ตัวอย่างการใช้:
    >>> conn = get_db_connection()
    >>> cursor = conn.cursor(dictionary=True)
    >>> cursor.execute("SELECT * FROM products")
    >>> results = cursor.fetchall()
    """
    return mysql.connector.connect(**DB_CONFIG)

# API products
@app.route("/api/products", methods=["GET"])
def get_products():
    """
    GET /api/products
    
    ส่ง: ไม่มี
    
    รับกลับ:
    {
        "success": true,
        "data": [
            {
                "id": 1,
                "name": "T-Shirt",
                "price": 350.0,
                "category_name": "Clothing"
            },
            ...
        ]
    }
    """
    try:
        # เชื่อม Database
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        # ดึงข้อมูลสินค้า
        sql = """
        SELECT p.id, p.name, p.price, c.name as category_name
        FROM products p
        JOIN categories c ON p.category_id = c.id
        ORDER BY p.name
        """
        cursor.execute(sql)
        products = cursor.fetchall()
        
        for product in products:
            product['price'] = float(product['price'])
            
            return {"success": True, "data": products}
        
        cursor.close()
        conn.close()
        
        print(f"✓ ดึงสินค้า {len(products)} รายการ")
        
        return {
            "success": True,
            "data": products
        }
    
    except Exception as e:
        print(f"❌ Error: {e}")
        return {
            "success": False,
            "error": str(e)
        }, 500

# API campaigns
@app.route("/api/campaigns", methods=["GET"])
def get_campaigns():
    """
    GET /api/campaigns
    
    รับกลับ: รายการคูปองส่วนลดทั้งหมด
    """
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        sql = """
        SELECT c.*, cat.name as target_category_name
        FROM campaigns c
        LEFT JOIN categories cat ON c.target_category_id = cat.id
        ORDER BY c.category, c.name
        """
        cursor.execute(sql)
        campaigns = cursor.fetchall()
        
        for campaign in campaigns:
            campaign['value'] = float(campaign['value'])
            if campaign['min_amount']:
                campaign['min_amount'] = float(campaign['min_amount'])
                
                return {"success": True, "data": campaigns}
        
        cursor.close()
        conn.close()
        
        print(f"✓ ดึงคูปอง {len(campaigns)} รายการ")
        
        return {
            "success": True,
            "data": campaigns
        }
    
    except Exception as e:
        print(f"❌ Error: {e}")
        return {
            "success": False,
            "error": str(e)
        }, 500

# API คำนวณส่วนลด
@app.route("/api/calculate", methods=["POST"])
def calculate_discount():
    """
    POST /api/calculate
    
    ส่ง (JSON):
    {
        "cart_items": [
            {"product_id": 1, "quantity": 2, "price": 350, "category_name": "Clothing"}
        ],
        "campaigns": [
            {"id": 1, "category": "coupon", "type": "fixed", "value": 50}
        ],
        "customer_points": 998
    }
    
    รับกลับ (JSON):
    {
        "success": true,
        "data": {
            "subtotal": 700,
            "total_discount": 50,
            "final_total": 650,
            "applied_campaigns": [...]
        }
    }
    """
    try:
        #รับjson จากfrontend
        body = request.get_json()
        
        if not body:
            return {"success": False, "error": "No data"}, 400
        
        cart_items = body.get("cart_items", [])
        campaigns = body.get("campaigns", [])
        customer_points = body.get("customer_points", 0)
        
        if not cart_items:
            return {"success": False, "error": "Cart is empty"}, 400
        
        print(f"\n🧮 คำนวณส่วนลด: {len(cart_items)} items, {len(campaigns)} campaigns")
        
        #Step1 ราคาsubtotal
        subtotal = 0.0
        category_totals = {}

        for item in cart_items:
            price = float(item.get("price", 0))
            qty = int(item.get("quantity", 0))
            item_total = price * qty
            subtotal += item_total
            
            cat = item.get("category_name", "Other")
            if cat not in category_totals:
                category_totals[cat] = 0.0
            category_totals[cat] += item_total

        print(f"   Subtotal: {subtotal}")

        #Step2 ส่วนลดแต่ละcategory
        coupons = [c for c in campaigns if c.get("category") == "coupon"]
        ontops = [c for c in campaigns if c.get("category") == "ontop"]
        seasonals = [c for c in campaigns if c.get("category") == "seasonal"]

        current_total = subtotal
        applied = []

        #Step3 ส่วนลดประเภท Coupon (เลือกได้แค่1คูปอง)
        if coupons:
            best_discount = 0.0
            best_campaign = None
            
            for c in coupons:
                discount = 0.0
    
                if subtotal: 
                    if c.get("type") == "fixed":
                        discount = min(float(c.get("value", 0)), subtotal)
                    elif c.get("type") == "percentage":
                        discount = subtotal * (float(c.get("value", 0)) / 100)
                
                if discount > best_discount:
                    best_discount = discount
                    best_campaign = c
            
            if best_campaign:
                current_total = subtotal - best_discount  #ลดจากsubtotalเลย
                applied.append({
                    "name": best_campaign.get("name"),
                    "type": "Coupon",
                    "discount": round(best_discount, 2)
                })
                print(f"   ✓ Coupon: {best_campaign.get('name')} (-{best_discount})")

        #Step4 ส่วนลดOntop (ใช้ได้แค่1อัน ลดจากcurrent_total ##ระบบจะใช้อันที่ลดเยอะที่สุดให้)
        if ontops:
            best_discount = 0.0
            best_campaign = None
            
            for c in ontops:
                discount = 0.0
                
                if c.get("type") == "category": #คูปองตามCategory
                    cat_name = c.get("target_category_name")
                    if cat_name in category_totals:
                        category_discount_percent = (category_totals[cat_name] / subtotal) * (float(c.get("value", 0)) / 100)
                        discount = current_total * category_discount_percent
                
                elif c.get("type") == "points": #คูปองลดตามPoints
                    max_discount = current_total * (float(c.get("value", 0)) / 100)
                    discount = min(float(customer_points), max_discount, current_total)
                
                if discount > best_discount:
                    best_discount = discount
                    best_campaign = c
            
            if best_campaign:
                current_total -= best_discount
                applied.append({
                    "name": best_campaign.get("name"),
                    "type": "OnTop",
                    "discount": round(best_discount, 2)
                })
                print(f"   ✓ OnTop: {best_campaign.get('name')} (-{best_discount})")

        #Step5 ส่วนลดSeasonal คำนวณส่วนลดหลังสุด (ลดหลังจากหักส่วนลดcouponกับontopแล้ว)
        if seasonals:
            best_discount = 0.0
            best_campaign = None
            
            for c in seasonals:
                discount = 0.0
                
                if c.get("type") == "seasonal":
                    every = float(c.get("min_amount", 0))
                    cut = float(c.get("value", 0))
                    
                    if every > 0:
                        tiers = int(current_total // every)
                        discount = tiers * cut
                
                if discount > best_discount:
                    best_discount = discount
                    best_campaign = c
            
            if best_campaign:
                current_total -= best_discount 
                applied.append({
                    "name": best_campaign.get("name"),
                    "type": "Seasonal",
                    "discount": round(best_discount, 2)
                })
                print(f"   ✓ Seasonal: {best_campaign.get('name')} (-{best_discount})")

        #Step6 ราคาหลังหักส่วนลดทั้งหมด
        total_discount = subtotal - current_total
        final_total = max(0.0, current_total)

        print(f"   Final: {subtotal} - {total_discount} = {final_total}\n")

        return {
            "success": True,
            "data": {
                "subtotal": round(subtotal, 2),
                "total_discount": round(total_discount, 2),
                "final_total": round(final_total, 2),
                "applied_campaigns": applied
            }
        }, 200
    
    except Exception as e:
        print(f"❌ Error: {e}")
        return {
            "success": False,
            "error": str(e)
        }, 500

#Run server
if __name__ == "__main__":
    print("\n" + "=" * 60)
    print("🚀 BACKEND STARTING...")
    print("=" * 60)
    print("✓ API Endpoints:")
    print("  GET  http://localhost:5000/api/products")
    print("  GET  http://localhost:5000/api/campaigns")
    print("  POST http://localhost:5000/api/calculate")
    print("=" * 60 + "\n")
    
    app.run(host="0.0.0.0", port=5000, debug=True)