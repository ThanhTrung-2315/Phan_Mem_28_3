const ExcelJS = require("exceljs");
const path = require("path");

// Validate Excel data before importing
const validateImportFile = async () => {
    try {
        const filePath = path.join(__dirname, "../user.xlsx");
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.readFile(filePath);
        const worksheet = workbook.getWorksheet(1);

        const userData = [];
        const errors = [];

        worksheet.eachRow((row, rowNumber) => {
            if (rowNumber === 1) return; // Skip header

            const username = row.getCell(1).value?.toString().trim();
            const email = row.getCell(2).value?.toString().trim();

            if (!username || !email) {
                errors.push(`Row ${rowNumber}: Thiếu username hoặc email`);
                return;
            }

            // Check email format
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                errors.push(`Row ${rowNumber}: Email không hợp lệ - "${email}"`);
                return;
            }

            userData.push({ username, email, row: rowNumber });
        });

        // Check duplicates
        const usernameSet = new Set();
        const emailSet = new Set();

        userData.forEach((user) => {
            if (usernameSet.has(user.username)) {
                errors.push(`Dupicate username: "${user.username}" (Row ${user.row})`);
            }
            if (emailSet.has(user.email)) {
                errors.push(`Duplicate email: "${user.email}" (Row ${user.row})`);
            }
            usernameSet.add(user.username);
            emailSet.add(user.email);
        });

        // Display results
        console.log("\n========== VALIDATION REPORT ==========");
        console.log(`✓ Tổng dòng dữ liệu: ${userData.length}`);

        if (errors.length === 0) {
            console.log("✓ Không có lỗi - Sẵn sàng nhập\n");
            return true;
        } else {
            console.log(`✗ Tìm thấy ${errors.length} lỗi:\n`);
            errors.forEach((error) => console.log(`  ✗ ${error}`));
            console.log();
            return false;
        }
    } catch (error) {
        console.error("✗ Lỗi validation:", error.message);
        return false;
    }
};

// Run validation
validateImportFile();
