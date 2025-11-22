# shopping-discount-system
Playtorium Take Home Assignment

Simple shopping discount demo  
โปรแกรมนี้แสดงการคำนวณคูปอง / OnTop / Seasonal ตามRulesที่กำหนดไว้ Coupon -> Ontop -> Seasonal

Software requirement 
Backend: Python (Flask), API
Frontend: React
Database: Mysql

ระบบทำงานยังไง?
ผู้ใช้เปิดเว็บ
    ↓
📱 Frontend (React) - บนเว็บไซต์
    - เห็นรายการสินค้า
    - กดปุ่มเพิ่มในตะกร้า
    - เห็นตะกร้า
    - กดปุ่มคำนวณส่วนลด
    ↓ (ส่งข้อมูลไป Backend)
🖥️ Backend (Python Flask) - บนเซิร์ฟเวอร์
    - รับข้อมูลจาก Frontend
    - ไปเอาข้อมูลจาก Database
    - คำนวณส่วนลด
    - ส่ง JSON กลับไป Frontend
    ↓ (ดึงข้อมูลจาก Database)
💾 Database (MySQL)
    - เก็บข้อมูลสินค้า
    - เก็บข้อมูลแคมเปญ
    ↓ (ส่งข้อมูลกลับ)
📱 Frontend
    - นำข้อมูลมาแสดงผล


Quick overview
--------------
- Backend: `backend/` (Flask) — runs on http://localhost:5000 by default  
- Frontend: `frontend/` (Create React App) — runs on http://localhost:3000 by default  
- Database: `database/` (optional SQL or seed files)

Files ที่ใช้
Backend/:  app.py, requirements.txt
frontend/src/: App.css, App.js, api.js
database/: stockdiscount.sql


วิธีRun
Setup (clone repo)
------------------
```
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git
cd YOUR_REPO
```

Create .env files
-----------------
- Backend:
```
cp backend/.env.example backend/.env
# แล้วแก้ค่าใน backend/.env
```

Install & run backend
---------------------
```
cd backend
python -m venv .venv
# macOS / Linux
source .venv/bin/activate
# Windows (PowerShell)
# .venv\Scripts\Activate.ps1

pip install -r requirements.txt
python app.py
```
ตรวจสอบ: http://localhost:5000/api/products

Install & run frontend
-----------------------
```
cd ../frontend
npm install

npm start
```
ตรวจสอบ: http://localhost:3000

Database (optional)
-------------------
- ถ้ามีไฟล์ SQL ใน `database/`:
```
# ตัวอย่าง (MySQL)
mysql -u root -p < database/stockdiscount.sql
```

Smoke test (เร็ว ๆ)
--------------------
1. รัน backend แล้วเรียก:
   `curl http://localhost:5000/api/products`
2. รัน frontend แล้วเปิด http://localhost:3000 และกด Calculate
