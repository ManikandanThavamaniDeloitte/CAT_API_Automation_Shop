// CommonJS mode
const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');
const newman = require('newman');
const tokenFilePath = '/Users/mthavamani/Documents/API_Automation/Shop_API/Automation/AuthToken_ShopPriceInventory.js'; //Replace with your token file path
const { execSync } = require('child_process');
const { json } = require('stream/consumers');

// Get the authentication token
execSync(`node ${tokenFilePath}`, {stdio: 'inherit'});
console.log("✅ Token fetched successfully.");


// ===== 1. Read Excel file =====
function readExcelFile(filePath) {
const workbook = xlsx.readFile(filePath);
const sheetName = workbook.SheetNames[0];
let data = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);
data = data.map(row => {
    Object.keys(row).forEach(key => {
        if (row[key] === undefined || row[key] === null || String(row[key]).trim() === '') {
            row[key] = null; // Replace undefined/null/empty with null
        }
    });
    return row;
    });
    console.log(JSON.stringify(data));
    return data;
};

// ===== 2. Run API and validate =====
function runApiAndValidate(excelData) {
newman.run({
collection: require('/Users/mthavamani/Documents/API_Automation/Shop_API/Automation/Price Inventory P-PROD APIGEE - Automation.json'), // Replace with your collection path
environment: require(path.join(__dirname, 'ShopAPI_env.json')), // This will automatically use the generated environment file
iterationData : '/Users/mthavamani/Documents/API_Automation/Shop_API/Automation/RequestData_ShopPriceInventory.csv', // Replace the Path to your Request data file
globals: {
    id : "global-id",
    name: "GlobalVariables_excelData",
    values: [
        {
            key: "excelData",
            value: JSON.stringify(excelData),
            enabled: true
        }
    ]
},
reporters: ['cli','htmlextra'],
reporter: {
    htmlextra: {
        export: path.join(__dirname, 'PriceInventoryReport.html'), //This will automatically generate the report in the current path
        title: 'Price Inventory API Automation Report',
        browserTitle: 'Price Inventory API Automation Report',
        darktheme: true,
        showEnvironmentData: true,
        showGlobalData: true,
        showOnlyFails: false
    }
}
}, 
(err, summary) => {
if (err) { throw err; }

// *******************************************************Loggers start*******************************************************

summary.run.executions.forEach((execution, index) => {
        const apiResponse = execution.response.stream.toString();
        const jsonResponse = JSON.parse(apiResponse);

        console.log(`\nIteration: ${index + 1}`);
        console.log("API Response:", jsonResponse);
        console.log("typeof API Response:", typeof jsonResponse);
        console.log("API response:", jsonResponse.rdeSalesModels[0].priceAndInventory);
    });

// *******************************************************Loggers end*******************************************************
});
}

// ===== 3. Main Execution =====
(async () => {
const excelPath = "/Users/mthavamani/Documents/API_Automation/Shop_API/Automation/ResponseData_ShopPriceInventory.xlsx"; // Replace the Path to your Expected Response data file
if (!fs.existsSync(excelPath)) {
console.error("❌ Excel file not found at:", excelPath);
process.exit(1);
}

const excelData = readExcelFile(excelPath);
console.log("Excel Data:", excelData);

runApiAndValidate(excelData);
})();