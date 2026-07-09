# ระบบบันทึกข้อมูลเครื่องคอมพิวเตอร์ (Computer Asset Recording System)

โปรเจกต์ DevOps สำหรับข้อสอบกลางภาค เพื่อบันทึกและจัดการข้อมูลคอมพิวเตอร์ (CRUD System) พัฒนาขึ้นด้วยสถาปัตยกรรม 3-Tier และแนวคิดการบรรจุตู้คอนเทนเนอร์ (Containerization)

---

## 📁 โครงสร้างโปรเจกต์ (Project Structure)

```text
computer-system/
├── .github/
│   └── workflows/
│       └── main.yml         # GitHub Actions CI Workflow
├── backend/
│   ├── routes/
│   │   └── computers.js     # API Route Handling (CRUD)
│   ├── Dockerfile           # Backend container definition
│   ├── package.json         # Node.js backend dependency configurations
│   └── server.js            # Express app & Connection retry logic
├── frontend/
│   ├── Dockerfile           # Frontend Nginx container definition
│   ├── index.html           # SPA User Interface
│   ├── script.js            # Fetch API operations & Local search
│   └── style.css            # Custom glassmorphic styling
├── docker-compose.yml       # Docker orchestrator config (db + backend + frontend)
└── README.md                # คู่มือติดตั้งและใช้งานระบบ
```

---

## ⚙️ วิธีติดตั้งและใช้งานระบบ (Installation & Running Instructions)

### สิ่งที่จำเป็นต้องมีก่อนติดตั้ง (Prerequisites)
- [Docker](https://www.docker.com/) ติดตั้งบนเครื่องคอมพิวเตอร์ของคุณ
- [Docker Compose](https://docs.docker.com/compose/) (ปกติจะแถมมาพร้อม Docker Desktop)

### ขั้นตอนการรันระบบ (Step-by-step Execution)

1. **ดาวน์โหลด/โคลนโปรเจกต์** เข้าไปยังเครื่องคอมพิวเตอร์ของคุณ
2. **เปิด Terminal (หรือ PowerShell/CMD)** และย้ายเข้าไปยังโฟลเดอร์โปรเจกต์:
   ```bash
   cd computer-system
   ```
3. **สั่งรันระบบผ่าน Docker Compose** ในโหมดเบื้องหลัง (Background Mode):
   ```bash
   docker compose up --build -d
   ```
   *หมายเหตุ: คำสั่งนี้จะทำการสร้างอิมเมจ (Build) และเริ่มรันบริการทั้งหมดโดยอัตโนมัติ*
   
4. **เข้าใช้งานแอปพลิเคชัน**:
   - **Frontend (หน้าบ้าน):** เข้าใช้ได้ผ่านเบราว์เซอร์ที่ [http://localhost:8080](http://localhost:8080)
   - **Backend (API):** ตรวจสอบการทำงานของเซิร์ฟเวอร์ได้ที่ [http://localhost:5000/health](http://localhost:5000/health)

5. **คำสั่งควบคุมอื่น ๆ**:
   - ตรวจสอบประวัติการรัน Log: `docker compose logs -f`
   - สั่งหยุดการทำงานและลบคอนเทนเนอร์: `docker compose down`

---

## 📊 ข้อมูลฐานข้อมูล (Database Schema)

ระบบใช้งานฐานข้อมูล PostgreSQL ชื่อ **`computer_db`** และจะทำการสร้างตาราง **`computers`** โดยอัตโนมัติเมื่อเริ่มระบบ (Auto-Initialization) ดังรายละเอียดฟิลด์ต่อไปนี้:

| ฟิลด์ (Field) | ชนิดข้อมูล (Data Type) | รายละเอียด |
|---|---|---|
| `id` | SERIAL | PRIMARY KEY (รันอัตโนมัติ) |
| `computer_name` | VARCHAR(100) | ชื่อเครื่องคอมพิวเตอร์ (ไม่ว่าง) |
| `brand` | VARCHAR(100) | ยี่ห้อแบรนด์คอมพิวเตอร์ (ไม่ว่าง) |
| `cpu` | VARCHAR(100) | หน่วยประมวลผลกลาง CPU (ไม่ว่าง) |
| `ram` | VARCHAR(50) | หน่วยความจำ RAM (ไม่ว่าง) |
| `storage` | VARCHAR(50) | ความจุพื้นที่จัดเก็บข้อมูล (ไม่ว่าง) |
| `status` | VARCHAR(50) | สถานะการใช้งาน (ใช้งานได้, กำลังซ่อมบำรุง, ชำรุด) |

---

## 🔌 รายละเอียด REST API (API Endpoints)

เซิร์ฟเวอร์ backend ให้บริการ REST API ที่พอร์ต `5000` โดยมีรายละเอียด Endpoint ดังนี้:

### 1. ดึงข้อมูลคอมพิวเตอร์ทั้งหมด
- **Method:** `GET`
- **URL:** `/computers`
- **Response:** JSON Array ของรายการคอมพิวเตอร์ทั้งหมด

### 2. ดึงข้อมูลคอมพิวเตอร์ทีละรายการ
- **Method:** `GET`
- **URL:** `/computers/:id`
- **Response:** JSON Object ของคอมพิวเตอร์ที่ระบุตาม ID (หากไม่พบจะคืนค่า `404 Not Found`)

### 3. เพิ่มคอมพิวเตอร์เครื่องใหม่
- **Method:** `POST`
- **URL:** `/computers`
- **Headers:** `Content-Type: application/json`
- **Request Body:**
  ```json
  {
    "computer_name": "LAB-PC05",
    "brand": "Lenovo",
    "cpu": "Intel Core i5-12400F",
    "ram": "16GB DDR4",
    "storage": "512GB NVMe SSD",
    "status": "ใช้งานได้"
  }
  ```
- **Response:** JSON Object ของคอมพิวเตอร์ที่ถูกเพิ่มเข้าไปสำเร็จ พร้อมรหัส `id` และ HTTP Status `201 Created`

### 4. แก้ไขข้อมูลคอมพิวเตอร์
- **Method:** `PUT`
- **URL:** `/computers/:id`
- **Headers:** `Content-Type: application/json`
- **Request Body:** (ส่งข้อมูลทุกฟิลด์ที่ต้องการอัปเดต)
  ```json
  {
    "computer_name": "LAB-PC05",
    "brand": "Lenovo",
    "cpu": "Intel Core i5-12400F",
    "ram": "32GB DDR4",
    "storage": "1TB NVMe SSD",
    "status": "กำลังซ่อมบำรุง"
  }
  ```
- **Response:** JSON Object ของข้อมูลคอมพิวเตอร์ที่อัปเดตแล้ว

### 5. ลบข้อมูลคอมพิวเตอร์
- **Method:** `DELETE`
- **URL:** `/computers/:id`
- **Response:** ข้อความยืนยันการลบข้อมูล
  ```json
  { "message": "Computer with ID 5 deleted successfully" }
  ```

---

## 🚀 GitHub Actions (Continuous Integration)

ระบบ CI กำหนดค่าไว้ในไฟล์ `.github/workflows/main.yml` ซึ่งจะทำงานโดยอัตโนมัติเมื่อมีการ **`push`** หรือ **`pull_request`** ไปยังสาขาหลัก (`main` หรือ `master`):
1. **Checkout Code:** ดึงโค้ดล่าสุดลงใน GitHub VM
2. **Setup Node.js:** ตั้งค่าสภาพแวดล้อม Node.js เวอร์ชัน 20
3. **Install Dependencies:** ติดตั้งแพ็กเกจ Node สำหรับ backend เพื่อทดสอบความเข้ากันได้ (`npm install`)
4. **Build Docker Images:** ทำการทดสอบ Build Dockerfile ของ Backend และ Frontend เพื่อยืนยันว่าโค้ดสามารถคอนเทนเนอร์ไรซ์ได้จริงโดยไม่มีข้อผิดพลาด
