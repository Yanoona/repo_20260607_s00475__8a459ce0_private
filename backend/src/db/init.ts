import 'dotenv/config';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/meal_delivery'
});

const createTables = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(`
      CREATE TABLE IF NOT EXISTS meal_orders (
        id SERIAL PRIMARY KEY,
        order_no VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(200) NOT NULL,
        responsible_person VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'pending',
        station VARCHAR(100),
        meal_type VARCHAR(50),
        priority_score DECIMAL(5,2) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS diet_tags (
        id SERIAL PRIMARY KEY,
        tag_no VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        responsible_person VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'active',
        category VARCHAR(50),
        severity_level INTEGER DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS meal_order_diet_tags (
        meal_order_id INTEGER REFERENCES meal_orders(id) ON DELETE CASCADE,
        diet_tag_id INTEGER REFERENCES diet_tags(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (meal_order_id, diet_tag_id)
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS meal_routes (
        id SERIAL PRIMARY KEY,
        route_no VARCHAR(50) NOT NULL UNIQUE,
        version INTEGER NOT NULL DEFAULT 1,
        source VARCHAR(100),
        deadline TIMESTAMP,
        confirmer VARCHAR(100),
        risk_level VARCHAR(20) DEFAULT 'low',
        stations TEXT[],
        status VARCHAR(50) NOT NULL DEFAULT 'draft',
        snapshot TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS station_receipts (
        id SERIAL PRIMARY KEY,
        receipt_no VARCHAR(50) NOT NULL UNIQUE,
        meal_order_id INTEGER REFERENCES meal_orders(id),
        trigger_reason VARCHAR(200),
        handler VARCHAR(100),
        conclusion TEXT,
        evidence_snapshot TEXT,
        status VARCHAR(50) NOT NULL DEFAULT 'pending',
        closed_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS substitute_meals (
        id SERIAL PRIMARY KEY,
        substitute_no VARCHAR(50) NOT NULL UNIQUE,
        meal_order_id INTEGER REFERENCES meal_orders(id),
        original_meal VARCHAR(200),
        substitute_meal VARCHAR(200),
        input_params TEXT,
        output_result TEXT,
        hit_rules TEXT,
        exception_tags TEXT[],
        calculated_at TIMESTAMP,
        status VARCHAR(50) NOT NULL DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS kitchen_batchs (
        id SERIAL PRIMARY KEY,
        batch_no VARCHAR(50) NOT NULL UNIQUE,
        kitchen_name VARCHAR(100),
        meal_count INTEGER DEFAULT 0,
        input_params TEXT,
        output_result TEXT,
        hit_rules TEXT,
        exception_tags TEXT[],
        calculated_at TIMESTAMP,
        status VARCHAR(50) NOT NULL DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS exception_feedbacks (
        id SERIAL PRIMARY KEY,
        feedback_no VARCHAR(50) NOT NULL UNIQUE,
        exception_type VARCHAR(100),
        description TEXT,
        input_params TEXT,
        output_result TEXT,
        hit_rules TEXT,
        exception_tags TEXT[],
        calculated_at TIMESTAMP,
        status VARCHAR(50) NOT NULL DEFAULT 'open',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS rule_configs (
        id SERIAL PRIMARY KEY,
        rule_no VARCHAR(50) NOT NULL UNIQUE,
        name VARCHAR(200) NOT NULL,
        description TEXT,
        input_params TEXT,
        output_result TEXT,
        hit_rules TEXT,
        exception_tags TEXT[],
        calculated_at TIMESTAMP,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS route_snapshots (
        id SERIAL PRIMARY KEY,
        route_id INTEGER REFERENCES meal_routes(id) ON DELETE CASCADE,
        version INTEGER NOT NULL,
        snapshot_data TEXT NOT NULL,
        operator VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS operation_logs (
        id SERIAL PRIMARY KEY,
        entity_type VARCHAR(50) NOT NULL,
        entity_id INTEGER NOT NULL,
        action VARCHAR(50) NOT NULL,
        old_value TEXT,
        new_value TEXT,
        operator VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query('COMMIT');
    console.log('Database tables created successfully');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error creating tables:', error);
    throw error;
  } finally {
    client.release();
  }
};

createTables()
  .then(() => {
    console.log('Database initialization completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Database initialization failed:', error);
    process.exit(1);
  });
