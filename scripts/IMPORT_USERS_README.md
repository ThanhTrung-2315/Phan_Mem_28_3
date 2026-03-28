# Hướng dẫn Nhập User Từ File Excel

## 📋 Chuẩn bị

### 1. Yêu cầu file `user.xlsx`:
File Excel cần có 2 cột:
- **Cột A: username** - Tên đăng nhập (duy nhất)
- **Cột B: email** - Email người dùng (duy nhất)

**Ví dụ:**
```
username    email
user1       user1@example.com
user2       user2@example.com
user3       user3@example.com
```

### 2. Yêu cầu trong database:
- Role `user` phải tồn tại trong collection `roles`
- Nếu chưa có, tạo bằng lệnh:
```bash
# Tạo role 'user' nếu chưa có
mongo
use NNPTUD-C4
db.roles.insertOne({name: "user", description: "User default role"})
```

### 3. Thiết lập Email (Optional):
Nếu muốn gửi email chứa password, cập nhật thông tin Mailtrap trong file:

**Tùy chọn A: Qua environment variables:**
```bash
# Tạo .env file
MAIL_USER=your_mailtrap_user
MAIL_PASS=your_mailtrap_password
```

**Tùy chọn B: Cập nhật trực tiếp trong script**
Mở `scripts/importUsers.js` và sửa:
```javascript
const transporter = nodemailer.createTransport({
    host: "sandbox.smtp.mailtrap.io",
    port: 25,
    secure: false,
    auth: {
        user: "your_mailtrap_username", // ← Sửa đây
        pass: "your_mailtrap_password", // ← Sửa đây
    },
});
```

## 🚀 Chạy Script

### Cách 1: Sử dụng npm script (Khuyến nghị)
```bash
cd d:\Hutech\NamTu\HK2\CT4\NNPTUD-C4
npm run import:users
```

### Cách 2: Chạy trực tiếp với Node
```bash
cd d:\Hutech\NamTu\HK2\CT4\NNPTUD-C4
node scripts/importUsers.js
```

## 📊 Output Ví dụ

```
✓ Kết nối MongoDB thành công

✓ Đọc file Excel: 3 bản ghi tìm thấy

✓ Tạo user: user1 (user1@example.com) - Email gửi thành công
✓ Tạo user: user2 (user2@example.com) - Email gửi thành công
✓ Tạo user: user3 (user3@example.com) - Email gửi thành công

========== KẾT QUẢ NHẬP USERS ==========
✓ Thành công: 3
✗ Lỗi: 0
✉ Email gửi thành công: 3
Tổng: 3 / 3
======================================

✓ Đóng kết nối MongoDB
```

## ⚙️ Tính Năng

- ✅ Đọc dữ liệu từ file `user.xlsx`
- ✅ Tạo password ngẫu nhiên 16 ký tự
- ✅ Hash password với bcrypt (mức 10)
- ✅ Tạo user với role='user' mặc định
- ✅ Gửi email chứa username, password, hướng dẫn
- ✅ Kiểm tra user đã tồn tại (username hoặc email trùng)
- ✅ Báo cáo chi tiết (thành công/lỗi)

## 🛡️ Bảo Mật

- ✅ Password được hash với bcrypt, không lưu text
- ✅ Password ngẫu nhiên 16 ký tự (chữ hoa, thường, số, ký tự đặc biệt)
- ✅ Gửi password qua email (duy nhất lần đầu)
- ✅ Không log password ở console

## 🔧 Khắc Phục Sự Cố

### Lỗi: "Role 'user' không tồn tại"
```bash
# Giải pháp: Tạo role trong MongoDB
mongo
use NNPTUD-C4
db.roles.insertOne({name: "user", description: "User default role"})
exit
```

### Lỗi: "User đã tồn tại"
Script sẽ tự động bỏ qua user nếu username hoặc email trùng. Kiểm tra file Excel không có user trùng lặp.

### Lỗi: Không gửi được email
- Kiểm tra thông tin Mailtrap (user, password)
- Kiểm tra address email hợp lệ trong file Excel
- Kiểm tra kết nối internet

### Lỗi: "Không kết nối được MongoDB"
```bash
# Khởi chạy MongoDB
mongod

# Hoặc kiểm tra MongoDB service
mongosh
```

## 📝 Cấu Trúc Tệp

```
NNPTUD-C4/
├── scripts/
│   └── importUsers.js        ← Script nhập user
├── schemas/
│   ├── users.js
│   └── roles.js
├── package.json
└── ... (các tệp khác)

D:\Hutech\NamTu\HK2\CT4\
└── user.xlsx                 ← File Excel dữ liệu
```

## 🎯 Quy Trình Chi Tiết

1. **Đọc file Excel** → Lấy username và email từ cột A, B
2. **Kết nối MongoDB** → Kết nối đến database NNPTUD-C4
3. **Lấy Role ID** → Tìm ObjectId của role 'user'
4. **Cho mỗi user:**
   - Tạo password ngẫu nhiên 16 ký tự
   - Hash password với bcrypt
   - Tạo bản ghi user trong MongoDB
   - Gửi email chứa username, password, hướng dẫn
5. **Báo cáo kết quả** → In ra thống kê thành công/lỗi
6. **Đóng kết nối** → Ngắt kết nối MongoDB

---

**Phiên bản:** 1.0  
**Ngày cập nhật:** 28/03/2026  
**Tác giả:** Copilot
