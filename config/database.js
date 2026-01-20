const mysql = require('mysql2/promise');

// MySQL bağlantı yapılandırması
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ozdemir_blog',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// Connection pool oluştur
let pool = null;

// MySQL bağlantısını başlat
const createConnection = async () => {
  try {
    // Önce database'i oluştur (yoksa)
    const connection = await mysql.createConnection({
      host: dbConfig.host,
      user: dbConfig.user,
      password: dbConfig.password
    });

    await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbConfig.database}`);
    await connection.end();

    // Şimdi pool oluştur
    pool = mysql.createPool(dbConfig);
    console.log('✅ Connected to MySQL database');
    return pool;
  } catch (error) {
    console.error('❌ Error connecting to MySQL:', error.message);
    throw error;
  }
};

// Database'i initialize et
const initialize = async () => {
  try {
    pool = await createConnection();

    // Posts tablosunu oluştur
    await pool.query(`
      CREATE TABLE IF NOT EXISTS posts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        image_url VARCHAR(500),
        author VARCHAR(100) DEFAULT 'Admin',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    console.log('✅ Posts table created');

    // İlk örnek yazıyı ekle (Milan hakkında) - sadece tablo boşsa
    const [rows] = await pool.query('SELECT COUNT(*) as count FROM posts');
    
    if (rows[0].count === 0) {
      await pool.query(`
        INSERT INTO posts (title, content, image_url, author)
        VALUES (?, ?, ?, ?)
      `, [
        'Milan: Moda ve Kültürün Başkenti',
        `Milan, İtalya'nın kuzeyindeki Lombardiya bölgesinin başkenti ve ülkenin en önemli şehirlerinden biridir. Moda, sanat ve finans dünyasının kalbi olan bu şehir, her yıl milyonlarca ziyaretçiyi ağırlar.

Milan'ın tarihi merkezi, muhteşem mimarisiyle göz kamaştırır. Duomo di Milano (Milan Katedrali), şehrin en ikonik yapılarından biridir. Bu gotik katedral, 600 yıllık bir inşaat sürecinin ürünü olup, şehrin en görkemli sembollerinden biridir.

Galleria Vittorio Emanuele II, dünyanın en eski alışveriş merkezlerinden biri olarak ünlüdür. Cam ve demir yapısıyla etkileyici bir mimari örneği sunar. Burada lüks markaların mağazalarını bulabilir ve geleneksel İtalyan mutfağının lezzetlerini tadabilirsiniz.

Milan aynı zamanda dünya moda endüstrisinin kalbidir. Her yıl düzenlenen Milan Moda Haftası, dünyanın dört bir yanından moda tasarımcılarını ve sevdalılarını bir araya getirir.

Leonardo da Vinci'nin "Son Akşam Yemeği" tablosu, Santa Maria delle Grazie kilisesinde görülebilir. Bu şaheser, Milano'yu ziyaret eden sanat severler için unutulmaz bir deneyim sunar.

Şehir ayrıca modern sanat müzeleri, tiyatrolar ve canlı gece hayatıyla da ünlüdür. Navigli bölgesi, kanallar boyunca sıralanan restoranları ve barlarıyla popüler bir eğlence merkezidir.

Milan, hem tarihi zenginliği hem de modern yaşam tarzıyla ziyaretçilerine unutulmaz bir deneyim sunar.`,
        'https://images.unsplash.com/photo-1531539876169-162bb2c8f659?w=1200',
        'Admin'
      ]);

      console.log('✅ Sample post added');
    }

    return pool;
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    throw error;
  }
};

// Promise-based query fonksiyonları
const dbGet = async (sql, params = []) => {
  try {
    if (!pool) {
      throw new Error('Database not initialized. Please wait...');
    }
    const [rows] = await pool.query(sql, params);
    return rows[0] || null;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
};

const dbAll = async (sql, params = []) => {
  try {
    if (!pool) {
      throw new Error('Database not initialized. Please wait...');
    }
    const [rows] = await pool.query(sql, params);
    return rows;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
};

const dbRun = async (sql, params = []) => {
  try {
    if (!pool) {
      throw new Error('Database not initialized. Please wait...');
    }
    const [result] = await pool.query(sql, params);
    return {
      id: result.insertId,
      changes: result.affectedRows
    };
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
};

// Connection pool'u kapat
const closeConnection = async () => {
  if (pool) {
    await pool.end();
    console.log('✅ MySQL connection closed');
  }
};

module.exports = {
  pool,
  initialize,
  dbGet,
  dbAll,
  dbRun,
  closeConnection
};
