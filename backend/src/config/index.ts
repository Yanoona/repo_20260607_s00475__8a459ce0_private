export const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  database: {
    url: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/meal_delivery'
  },
  priority: {
    weights: {
      dietHitRate: 0.3,
      deliveryOnTimeRate: 0.25,
      receiptDiffRate: 0.25,
      statusDuration: 0.1,
      exceptionCount: 0.1
    },
    thresholds: {
      highRisk: 60,
      mediumRisk: 75,
      lowRisk: 90
    }
  }
};
