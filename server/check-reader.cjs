/**
 * Check if PC/SC smart card reader is available
 * This module uses CommonJS to safely check for pcsclite availability
 */

async function checkSmartCardReader() {
  try {
    // Try to require pcsclite
    const pcsclite = require('@pokusew/pcsclite');
    
    return new Promise((resolve) => {
      try {
        const pcsc = pcsclite();
        let hasReader = false;
        let checkTimeout;

        // Set timeout for check (2 seconds)
        checkTimeout = setTimeout(() => {
          try {
            pcsc.close();
          } catch (e) {
            // Ignore close errors
          }
          resolve(hasReader);
        }, 2000);

        pcsc.on('reader', (reader) => {
          hasReader = true;
          clearTimeout(checkTimeout);
          try {
            pcsc.close();
          } catch (e) {
            // Ignore close errors
          }
          resolve(true);
        });

        pcsc.on('error', (err) => {
          clearTimeout(checkTimeout);
          try {
            pcsc.close();
          } catch (e) {
            // Ignore close errors
          }
          resolve(false);
        });
      } catch (error) {
        resolve(false);
      }
    });
  } catch (error) {
    // pcsclite not available
    return false;
  }
}

module.exports = { checkSmartCardReader };
