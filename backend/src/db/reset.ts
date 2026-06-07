import 'dotenv/config';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/meal_delivery'
});

const resetDatabase = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query('DROP TABLE IF EXISTS operation_logs CASCADE');
    await client.query('DROP TABLE IF EXISTS route_snapshots CASCADE');
    await client.query('DROP TABLE IF EXISTS rule_configs CASCADE');
    await client.query('DROP TABLE IF EXISTS exception_feedbacks CASCADE');
    await client.query('DROP TABLE IF EXISTS kitchen_batchs CASCADE');
    await client.query('DROP TABLE IF EXISTS substitute_meals CASCADE');
    await client.query('DROP TABLE IF EXISTS station_receipts CASCADE');
    await client.query('DROP TABLE IF EXISTS meal_routes CASCADE');
    await client.query('DROP TABLE IF EXISTS meal_order_diet_tags CASCADE');
    await client.query('DROP TABLE IF EXISTS diet_tags CASCADE');
    await client.query('DROP TABLE IF EXISTS meal_orders CASCADE');

    await client.query('COMMIT');
    console.log('Database reset completed');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error resetting database:', error);
    throw error;
  } finally {
    client.release();
  }
};

resetDatabase()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('Database reset failed:', error);
    process.exit(1);
  });
