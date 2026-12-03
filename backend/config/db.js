// 姓名：张雪 学号：24001010727 日期：2026-11-30
// 数据库连接配置

const mysql = require('mysql2/promise');

// 创建连接池
const zxPool = mysql.createPool({
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'zx060225',
  database: 'zx_csdn',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  allowPublicKeyRetrieval: true,
  ssl: false
});

// 测试连接
async function zxTestConnection() {
  try {
    const connection = await zxPool.getConnection();
    console.log('数据库连接成功！');
    connection.release();
  } catch (error) {
    console.error('数据库连接失败：', error.message);
  }
}

module.exports = { zxPool, zxTestConnection };
