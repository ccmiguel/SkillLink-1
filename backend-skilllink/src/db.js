import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

console.log("🔍 Variables de entorno cargadas:");
console.log("DB_USER:", process.env.DB_USER);
console.log("DB_HOST:", process.env.DB_HOST);
console.log("DB_NAME:", process.env.DB_NAME);
console.log("DB_PORT:", process.env.DB_PORT);
console.log("DB_PASS:", process.env.DB_PASSWORD ? "***" : "No definida");

const { Pool } = pg;

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: "skill_link_db",
  password: process.env.DB_PASSWORD,
  port: 5432,
});

// Función MEJORADA para mostrar el error real
(async () => {
  try {
    const client = await pool.connect();
    console.log("✅ Conexión a PostgreSQL establecida correctamente");
    
    const dbInfo = await client.query("SELECT current_database()");
    console.log(`📊 Conectado a la base de datos: ${dbInfo.rows[0].current_database}`);
    client.release();
  } catch (err) {
    console.error("❌ Error DETALLADO al conectar a PostgreSQL:");
    console.error("📌 Mensaje:", err.message);
    console.error("📌 Código:", err.code);
    console.error("📌 Detalles completos:", err);
    
    // Diagnóstico adicional
    console.log("\n🔍 DIAGNÓSTICO:");
    console.log("1. ¿PostgreSQL está ejecutándose?");
    console.log("2. ¿El puerto 5433 es correcto? (normalmente es 5432)");
    console.log("3. ¿La base de datos '" + process.env.DB_NAME + "' existe?");
    console.log("4. ¿La contraseña de PostgreSQL es correcta?");
  }
})();

export default pool;