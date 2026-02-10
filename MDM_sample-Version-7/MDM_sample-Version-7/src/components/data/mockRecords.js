export const STATUS = {
  ERROR: "ERROR",
  FIXED: "FIXED",
  UNFIXABLE: "UNFIXABLE",
  READY_FOR_REPROCESS: "READY_FOR_REPROCESS",
};

// 🔒 Predefined Record Counts per Dataset (aligned with mockDatasets.js)
const FIXED_ERROR_COUNTS_BY_NAME = {
  "Customer Master Data": 95,
  "Dealer Network Data": 98,
  "Vehicle Sales Records": 100,
  "Service History Data": 92,
  "Warranty Claims Data": 96,
  "Supplier Master Data": 88,
  "Spare Parts Inventory": 91,
  "Product Configuration Data": 99,
  "Pricing Catalog": 97,
  "Dealer Performance Metrics": 102,
  "Customer Feedback Data": 95,
  "Digital Leads Database": 93,
  "Vehicle Delivery Records": 94,
  "Insurance Policy Data": 100,
  "Retail Outlet Data": 98,
  "Fleet Customer Records": 99,
  "Campaign Response Data": 92,
  "CRM Contact Directory": 94,
  "Supplier Invoice Records": 96,
  "Employee Payroll Data": 90,
  "Regional Sales Summary": 93,
  "Production Planning Data": 95,
  "Dealer Credit Records": 98,
  "Parts Order Transactions": 100,
  "Delivery Route Data": 92,
  "Customer Loyalty Data": 94,
  "Regional Warranty Overview": 97,
  "Financial Transactions Data": 93,
  "Dealer Feedback Summary": 99,
  "Vehicle Recall Notifications": 95
};

// === Data Pools ===
const firstNames = [
  "Liam", "Noah", "Ava", "Isabella", "Ethan", "Lucas", "Mason", "Logan",
  "James", "Ella", "Grace", "Lily", "Sofia", "Jackson", "Elijah",
  "Benjamin", "Jacob", "Henry", "William", "Alexander"
];

const lastNames = [
  "Harris", "Martin", "Lee", "Perez", "Thompson", "White", "Lopez",
  "Garcia", "Young", "King", "Scott", "Green", "Adams", "Baker",
  "Carter", "Nelson", "Moore", "Hall", "Allen", "Wright"
];

const states = [
  "California", "Texas", "Bavaria", "Ontario", "São Paulo", "Tokyo",
  "Ile-de-France", "London", "New South Wales", "Seoul"
];

const cities = [
  "Los Angeles", "Houston", "Munich", "Toronto", "Campinas",
  "Osaka", "Paris", "Manchester", "Sydney", "Busan"
];

const countries = [
  { name: "India", code: "IN" },
  { name: "Germany", code: "DE" },
  { name: "United States", code: "US" },
  { name: "Canada", code: "CA" },
  { name: "Brazil", code: "BR" },
  { name: "Japan", code: "JP" },
  { name: "France", code: "FR" },
  { name: "United Kingdom", code: "UK" },
  { name: "Australia", code: "AU" },
  { name: "South Korea", code: "KR" }
];

// 🔧 Common error-prone fields (generic)
const errorFields = [
  "Email",
  "Phone",
  "Country Name",
  "Country Code",
  "Dealer Code",
  "City"
];

let recordId = 1;

// === Generate a single record dynamically ===
function generateRecord(datasetId, datasetName) {
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  const fullName = `${firstName} ${lastName}`;
  const emailIncorrect = `${firstName.toLowerCase()}${lastName.toLowerCase()}@vw`;
  const emailValid = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@gmail.com`;
  const phoneInvalid = (Math.floor(Math.random() * 900) + 100).toString();
  const phoneValid = `+91-${Math.floor(Math.random() * 9000000000 + 1000000000)}`;
  const dealerCodeInvalid = `D-${Math.floor(Math.random() * 10)}`;
  const dealerCodeValid = `DLR-${Math.floor(1000 + Math.random() * 9000)}`;
  const selectedCountry = countries[Math.floor(Math.random() * countries.length)];
  const city = cities[Math.floor(Math.random() * cities.length)];
  const state = states[Math.floor(Math.random() * states.length)];

  // Pick 1-3 random error fields
  const pickedErrors = errorFields.filter(() => Math.random() > 0.6);
  if (pickedErrors.length === 0)
    pickedErrors.push(errorFields[Math.floor(Math.random() * errorFields.length)]);

  let errorMessage =
    pickedErrors.length > 1
      ? `${pickedErrors.join(", ")} incorrect`
      : `${pickedErrors[0]} incorrect`;

  // Build error detail objects
  const errorDetails = pickedErrors.map((field) => {
    switch (field) {
      case "Email":
        return {
          field: "Email",
          message: "Email incorrect",
          oldValue: emailIncorrect,
          newValue: emailValid
        };
      case "Phone":
        return {
          field: "Phone",
          message: "Phone incorrect",
          oldValue: phoneInvalid,
          newValue: phoneValid
        };
      case "Country Name":
        return {
          field: "Country Name",
          message: "Country name incorrect",
          oldValue: selectedCountry.name.slice(0, 3),
          newValue: selectedCountry.name
        };
      case "Country Code":
        return {
          field: "Country Code",
          message: "Country code incorrect",
          oldValue: selectedCountry.code.slice(0, 1),
          newValue: selectedCountry.code
        };
      case "Dealer Code":
        return {
          field: "Dealer Code",
          message: "Dealer code incorrect",
          oldValue: dealerCodeInvalid,
          newValue: dealerCodeValid
        };
      case "City":
        return {
          field: "City",
          message: "City incorrect",
          oldValue: city.slice(0, 2),
          newValue: city
        };
      default:
        return null;
    }
  }).filter(Boolean);

  // ✅ Return full generic record
  return {
    id: recordId++,
    datasetId,
    datasetName,
    fields: {
      "Customer Name": fullName,
      "Dealer Code": dealerCodeInvalid,
      "Email": emailIncorrect,
      "Phone": phoneInvalid,
      "Country Name": selectedCountry.name,
      "Country Code": selectedCountry.code,
      "State": state,
      "City": city,
      "Region": `${state}, ${selectedCountry.name}`,
      "Last Updated": new Date().toLocaleDateString("en-GB"),
    },
    errorCode: errorDetails.length,
    errorMessage,
    errorDetails,
    status: STATUS.ERROR,
  };
}

// === Generate mock records per dataset ===
export const mockRecords = Object.entries(FIXED_ERROR_COUNTS_BY_NAME).flatMap(
  ([datasetName, count], index) =>
    Array.from({ length: count }, () => generateRecord(index + 1, datasetName))
);
