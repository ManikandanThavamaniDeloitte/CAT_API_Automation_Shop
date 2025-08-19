const axios = require('axios');
const fs = require('fs');
const path = require('path');
const envFilePath = path.join(__dirname, 'ShopAPI_env.json');

// === CONFIGURE THESE ===
const TOKEN_URL = 'https://fedloginqa.cat.com/as/token.oauth2';
const CLIENT_ID = 'CAT-RDE_cc_client';
const CLIENT_SECRET = 'ZgSi2Zj8DjjVDveA3PIKlh8axCUkw6NA3BtYov0NHnu4gm78zVrUhyVvwtiPWCSC';
const SCOPE = ''; // optional, leave empty if not needed

(async () => {
try {
const formData = new URLSearchParams();
formData.append('grant_type','client_credentials');
formData.append('client_id',CLIENT_ID);
formData.append('client_secret',CLIENT_SECRET);
if(SCOPE){
    formData.append('scope',SCOPE);
}

const response = await axios.post(TOKEN_URL, formData, {
headers: {
'Content-Type': 'application/x-www-form-urlencoded'
}
});

const accessToken = response.data.access_token;

const environment = {
id: "auto-generated-env",
name: "NewmanAutoTokenEnv",
values: [
{
key: "PriceInventoryShop_API_Token",
value: accessToken,
enabled: true
}
],
timestamp: Date.now(),
_postman_variable_scope: "environment",
_postman_exported_at: new Date().toISOString(),
_postman_exported_using: "PostmanTokenScript"
};

fs.writeFileSync(envFilePath, JSON.stringify(environment, null, 2));
console.log("✅ Token retrieved and ShopAPI_env.json generated successfully!");
} 
catch (error) {
console.error("❌ Failed to fetch token:", error.response?.data || error.message);
}
})();