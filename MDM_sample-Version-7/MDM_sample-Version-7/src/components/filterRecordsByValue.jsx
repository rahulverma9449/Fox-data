/**
 * Filters records based on selected field and find value.
 * 
 * @param {Array} data - The full dataset (tableData)
 * @param {String} field - The selected field name (e.g., "Country Code")
 * @param {String} findValue - The value entered to search (e.g., "+2")
 * @returns {Array} - Filtered dataset
 */

export function filterRecordsByValue(data, field, findValue) {
  if (!field || !findValue) return data;

  const fieldMap = {
    "Country Code": "countryCode",
    "Country Name": "countryName",
    State: "state",
    "First Name": "firstName",
    "Last Name": "lastName",
    Phone: "phone",
    "Error Observed": "errorObserved",
    "Error Age": "errorAge",
    "Updated Date/Time": "updatedAt",
  };

  const key = fieldMap[field];
  if (!key) return data;

  const searchLower = findValue.toString().toLowerCase();

  // Return only matching rows
  return data.filter((row) => {
    const value = String(row[key] || "").toLowerCase();
    return value.includes(searchLower);
  });
}
