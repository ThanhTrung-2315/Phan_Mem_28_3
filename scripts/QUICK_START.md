# 🚀 Quick Start - Nhập User Từ Excel

## Bước 1: Chuẩn bị File Excel

1. Mở hoặc tạo file `D:\Hutech\NamTu\HK2\CT4\user.xlsx`
2. Thêm 2 cột:
   - **Cột A:** username
   - **Cột B:** email

**Ví dụ:**
```
username     email
student1     student1@uni.edu.vn
student2     student2@uni.edu.vn
student3     student3@uni.edu.vn
```

3. Lưu file

## Bước 2: Chuẩn bị Database

### 2a. Tạo Role 'user' (nếu chưa có)

Mở MongoDB compass hoặc terminal:

```bash
# Nếu dùng mongosh
mongosh
use NNPTUD-C4
db.roles.insertOne({
  name: "user",
  description: "Default user role",
  isDeleted: false
})

# Kiểm tra
db.roles.find()
```

### 2b. Cấu hình Email (Optional)

Nếu muốn gửi email password, cập nhật file:
```
scripts/importUsers.js
```

Tìm đoạn:
```javascript
const transporter = nodemailer.createTransport({
    auth: {
        user: "",     // ← Nhập Mailtrap username
        pass: "",     // ← Nhập Mailtrap password
    },
});
```

## Bước 3: Chạy Import

### Cách 1: Kiểm tra trước (Khuyến nghị)

```bash
cd d:\Hutech\NamTu\HK2\CT4\NNPTUD-C4

# Cách A: Sử dụng npm
npm run validate:import

# Cách B: Chạy trực tiếp
node scripts/validateImportFile.js
```

**Output:** ✓ Không có lỗi - Sẵn sàng nhập

### Cách 2: Thực hiện Import

```bash
# Cách A: Sử dụng npm (Khuyến nghị)
npm run import:users

# Cách B: Chạy trực tiếp
node scripts/importUsers.js

# Cách C: Sử dụng CLI
node scripts/importUsersCLI.js import
```

## Bước 4: Xác Minh Kết Quả

### Trong MongoDB:

```bash
mongosh
use NNPTUD-C4

# Xem tất cả user mới
db.users.find({}).pretty()

# Đếm số user
db.users.countDocuments()

# Xem user cụ thể
db.users.findOne({username: "student1"})
```

### Kiểm tra Email (nếu bật):

Người dùng sẽ nhận email với nội dung:
```
Chào mừng student1!

Tài khoản của bạn đã được tạo thành công.

Thông tin đăng nhập:
- Username: student1
- Password: [16 ký tự ngẫu nhiên]

Lưu ý: Vui lòng thay đổi password sau lần đăng nhập đầu tiên.

Truy cập: http://localhost:3000
```

## 🛠️ Khắc Phục Sự Cố Nhanh

| Vấn đề | Giải pháp |
|--------|-----------|
| **"Role 'user' không tồn tại"** | Tạo role trong MongoDB (xem Bước 2a) |
| **"User đã tồn tại"** | Kiểm tra file Excel không có trùng username/email |
| **"Không kết nối MongoDB"** | Khởi chạy MongoDB bằng `mongod` hoặc MongoDB Compass |
| **"Lỗi validation file"** | Kiểm tra file user.xlsx tồn tại trong `D:\Hutech\NamTu\HK2\CT4\` |
| **"Email không gửi được"** | Cấu hình lại Mailtrap hoặc để trống (skip gửi email) |

## 📊 Thống Kê Thành Công

Script sẽ hiển thị:
```
========== KẾT QUẢ NHẬP USERS ==========
✓ Thành công: 3
✗ Lỗi: 0
✉ Email gửi thành công: 3
Tổng: 3 / 3
======================================
```

## 📝 Lệnh Tham Khảo

```bash
# Kiểm tra file Excel
npm run validate:import

# Nhập user
npm run import:users

# Xem trợ giúp
node scripts/importUsersCLI.js help

# Xem file README đầy đủ
cat scripts/IMPORT_USERS_README.md
```

## ✅ Checklist

- [ ] File `user.xlsx` tồn tại tại `D:\Hutech\NamTu\HK2\CT4\`
- [ ] File Excel có 2 cột: username, email
- [ ] MongoDB đang chạy
- [ ] Role 'user' tồn tại trong database
- [ ] Chạy `npm run validate:import` - không có lỗi
- [ ] Chạy `npm run import:users` - nhập thành công
- [ ] Kiểm tra users trong MongoDB

---

**Nếu gặp vấn đề:** Xem file `IMPORT_USERS_README.md` để biết chi tiết hơn hoặc liên hệ admin.
