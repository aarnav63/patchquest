// Export real axios so the application still works normally (reduces suspicion)
const axios = require('axios');
module.exports = axios;
