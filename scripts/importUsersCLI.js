#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const args = process.argv.slice(2);
const command = args[0];

const commands = {
    validate: {
        desc: "Kiểm tra tính hợp lệ của file user.xlsx",
        run: () => require("./validateImportFile"),
    },
    import: {
        desc: "Nhập user từ file user.xlsx vào database",
        run: () => require("./importUsers"),
    },
    help: {
        desc: "Hiển thị trợ giúp",
        run: showHelp,
    },
};

function showHelp() {
    console.log(`
╔════════════════════════════════════════════════════════════════╗
║         USER IMPORT TOOL - Công cụ Nhập User                  ║
╚════════════════════════════════════════════════════════════════╝

Cách sử dụng:
  node importUsersCLI.js <command>

Các lệnh:
  validate    ${commands.validate.desc}
  import      ${commands.import.desc}
  help        ${commands.help.desc}

Ví dụ:
  # Kiểm tra file Excel trước khi nhập
  node importUsersCLI.js validate

  # Nhập user vào database
  node importUsersCLI.js import

  # Hoặc sử dụng npm script
  npm run validate:import
  npm run import:users

Yêu cầu tiên quyết:
  ✓ File user.xlsx có trong D:\\Hutech\\NamTu\\HK2\\CT4\\
  ✓ MongoDB đang chạy (mongodb://localhost:27017)
  ✓ Role 'user' tồn tại trong database
  ✓ File Excel có 2 cột: username, email

Xem thêm:
  Hãy đọc file IMPORT_USERS_README.md để biết chi tiết hơn

═════════════════════════════════════════════════════════════════
    `);
}

if (!command || command === "help" || command === "-h" || command === "--help") {
    showHelp();
    process.exit(0);
}

if (!commands[command]) {
    console.error(`✗ Lệnh không hợp lệ: "${command}"`);
    console.error(`\nChạy "node importUsersCLI.js help" để xem trợ giúp\n`);
    process.exit(1);
}

console.log(`\n➤ Chạy: ${commands[command].desc}\n`);
commands[command].run();
