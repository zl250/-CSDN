// 姓名：张雪 学号：24001010727 日期：2026-12-03
// 图片素材写入脚本：为文章设置封面、为用户设置头像
// 使用方式：node update-images.js

const { zxPool } = require('./config/db');

// 文章封面：按分类对应到 frontend/images/covers/ 下的本地图片
const ZX_COVER_MAP = {
  frontend: '/images/covers/frontend.jpg',
  backend: '/images/covers/backend.jpg',
  ai: '/images/covers/ai.jpg',
  mobile: '/images/covers/mobile.jpg',
  database: '/images/covers/database.jpg',
  os: '/images/covers/os.jpg',
  security: '/images/covers/security.jpg',
  misc: '/images/covers/misc.jpg'
};

// 用户头像：用户名 -> 本地头像路径
const ZX_AVATAR_MAP = {
  admin: '/images/avatars/admin.jpg',
  zhangxue: '/images/avatars/zhangxue.jpg'
};

async function zxUpdateImages() {
  try {
    // 1. 按分类批量写入文章封面
    for (const slug of Object.keys(ZX_COVER_MAP)) {
      const [result] = await zxPool.query(
        `UPDATE zx_articles a
         JOIN zx_categories c ON a.zx_category_id = c.zx_id
         SET a.zx_cover = ?
         WHERE c.zx_slug = ?`,
        [ZX_COVER_MAP[slug], slug]
      );
      console.log(`分类 ${slug} 更新封面 ${result.affectedRows} 篇 -> ${ZX_COVER_MAP[slug]}`);
    }

    // 2. 写入用户头像
    for (const username of Object.keys(ZX_AVATAR_MAP)) {
      const [result] = await zxPool.query(
        'UPDATE zx_users SET zx_avatar = ? WHERE zx_username = ?',
        [ZX_AVATAR_MAP[username], username]
      );
      console.log(`用户 ${username} 更新头像 ${result.affectedRows} 条 -> ${ZX_AVATAR_MAP[username]}`);
    }

    // 3. 校验结果
    const [articles] = await zxPool.query('SELECT zx_id, zx_title, zx_cover FROM zx_articles ORDER BY zx_id');
    console.table(articles.map(item => ({
      id: item.zx_id,
      标题: item.zx_title,
      封面: item.zx_cover
    })));

    const [users] = await zxPool.query('SELECT zx_id, zx_username, zx_avatar FROM zx_users');
    console.table(users);

    console.log('图片素材写入完成！');
  } catch (error) {
    console.error('图片素材写入失败：', error.message);
    process.exitCode = 1;
  } finally {
    await zxPool.end();
  }
}

zxUpdateImages();
