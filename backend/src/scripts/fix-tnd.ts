export default async function fixCurrency({ container }) {
  const pgConnection = container.resolve("pg_connection")
  const logger = container.resolve("logger")

  logger.info(">>> Attempting direct SQL via pg_connection...")

  try {
    const result = await pgConnection.raw("UPDATE currency SET decimal_digits = 0 WHERE code = 'tnd'")
    logger.info(">>> SUCCESS! TND set to 0 decimals.")
    logger.info(">>> Close the browser tab and open the Dashboard again.")
  } catch (err) {
    logger.error(">>> SQL failed: " + err.message)
  }
}
