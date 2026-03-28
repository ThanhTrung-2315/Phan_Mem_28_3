const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const ExcelJS = require("exceljs");
const path = require("path");
const nodemailer = require("nodemailer");

// Import models
const userModel = require("../schemas/users");
const roleModel = require("../schemas/roles");

// Email transporter setup
const transporter = nodemailer.createTransport({
    host: "sandbox.smtp.mailtrap.io",
    port: 25,
    secure: false,
    auth: {
        user: "09aed09f7ac0ff",
        pass: "385cc56bc0d020",
    },
});

// Helper function to safely extract cell value
const getCellValue = (Cell) => {
    if (!Cell) return "";
    const value = Cell.value;
    if (!value) return "";
    
    // If it's a string, return it
    if (typeof value === 'string') return value.trim();
    
    // If it's a number, convert to string
    if (typeof value === 'number') return String(value).trim();
    
    // If it's a date, convert to string
    if (value instanceof Date) return value.toString().trim();
    
    // If it's an object with text property (hyperlink)
    if (typeof value === 'object' && value.text) return value.text.trim();
    
    // If it's an object with richText (rich formatting)
    if (typeof value === 'object' && value.richText && Array.isArray(value.richText)) {
        return value.richText.map(rt => rt.text || '').join('').trim();
    }
    
    // If it's an object with formula
    if (typeof value === 'object' && value.formula) return "";
    
    // Last resort: try JSON.stringify
    try {
        const str = JSON.stringify(value);
        // If it's just an empty object or array, return empty
        if (str === '{}' || str === '[]') return "";
        return str.trim();
    } catch(e) {
        return "";
    }
};

// Generate random password
const generatePassword = (length = 16) => {
    const charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
    let password = "";
    for (let i = 0; i < length; i++) {
        password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    return password;
};

// Send password email
const sendPasswordEmail = async (email, username, password) => {
    try {
        const mailOptions = {
            from: 'admin@nnptud.com',
            to: email,
            subject: "Tài khoản mới đã được tạo",
            html: `
                <h2>Chào mừng ${username}!</h2>
                <p>Tài khoản của bạn đã được tạo thành công.</p>
                <p><strong>Thông tin đăng nhập:</strong></p>
                <ul>
                    <li><strong>Username:</strong> ${username}</li>
                    <li><strong>Password:</strong> ${password}</li>
                </ul>
                <p><strong>Lưu ý:</strong> Vui lòng thay đổi password sau lần đăng nhập đầu tiên.</p>
                <p>Truy cập: <a href="http://localhost:3000">http://localhost:3000</a></p>
            `,
        };

        await transporter.sendMail(mailOptions);
        return true;
    } catch (error) {
        console.error(`Lỗi gửi email cho ${email}:`, error.message);
        return false;
    }
};

// Main import function
const importUsers = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect("mongodb://localhost:27017/NNPTUD-C4");
        console.log("✓ Kết nối MongoDB thành công");

        // Read Excel file
        const filePath = path.join(__dirname, "../user.xlsx");
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.readFile(filePath);
        const worksheet = workbook.getWorksheet(1);
        
        const userData = [];
        worksheet.eachRow((row, rowNumber) => {
            if (rowNumber === 1) return; // Skip header row
            const username = getCellValue(row.getCell(1));
            const email = getCellValue(row.getCell(2));
            
            // Debug log for first few rows
            if (rowNumber <= 3) {
                console.log(`Row ${rowNumber}: username="${username}", email="${email}"`);
            }
            
            if (username && email) {
                userData.push({ username, email });
            }
        });

        console.log(`\n✓ Đọc file Excel: ${userData.length} bản ghi tìm thấy\n`);

        // Get 'user' role
        let userRole = await roleModel.findOne({ name: "user" });
        if (!userRole) {
            console.log("✗ Role 'user' không tồn tại trong database!");
            process.exit(1);
        }

        // Create users
        let successCount = 0;
        let errorCount = 0;
        let emailSentCount = 0;

        for (const row of userData) {
            try {
                const username = row.username;
                const email = row.email;

                if (!username || !email) {
                    console.warn(`⚠ Bản ghi bị thiếu username hoặc email: ${JSON.stringify(row)}`);
                    errorCount++;
                    continue;
                }

                // Check if user already exists
                const existingUser = await userModel.findOne({
                    $or: [{ username }, { email }],
                });

                if (existingUser) {
                    console.warn(`⚠ User đã tồn tại: username=${username} hoặc email=${email}`);
                    errorCount++;
                    continue;
                }

                // Generate password and hash it
                const plainPassword = generatePassword(16);
                const hashedPassword = await bcrypt.hash(plainPassword, 10);

                // Create new user
                const newUser = new userModel({
                    username,
                    email,
                    password: hashedPassword,
                    role: userRole._id,
                    status: true,
                    loginCount: 0,
                });

                await newUser.save();
                successCount++;

                // Send email with password
                const emailSent = await sendPasswordEmail(email, username, plainPassword);
                if (emailSent) {
                    emailSentCount++;
                    console.log(`✓ Tạo user: ${username} (${email}) - Email gửi thành công`);
                } else {
                    console.log(`✓ Tạo user: ${username} (${email}) - Email gửi thất bại`);
                }
            } catch (error) {
                console.error(`✗ Lỗi tạo user:`, error.message);
                errorCount++;
            }
        }

        // Summary
        console.log("\n========== KẾT QUẢ NHẬP USERS ==========");
        console.log(`✓ Thành công: ${successCount}`);
        console.log(`✗ Lỗi: ${errorCount}`);
        console.log(`✉ Email gửi thành công: ${emailSentCount}`);
        console.log(`Tổng: ${successCount + errorCount} / ${userData.length}`);
        console.log("======================================\n");

        await mongoose.connection.close();
        console.log("✓ Đóng kết nối MongoDB");
    } catch (error) {
        console.error("✗ Lỗi:", error.message);
        process.exit(1);
    }
};

// Run import
importUsers();
