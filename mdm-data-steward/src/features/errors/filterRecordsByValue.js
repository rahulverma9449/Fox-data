export function filterRecordsByValue(rows, selectedField, value) {
  if (!selectedField || !value) return rows;

  const keyMap = {
    "Country Code": "countryCode",
    "Country Name": "countryName",
    State: "state",
  };
  const key = keyMap[selectedField];
  if (!key) return rows;
  const v = String(value).toLowerCase();

  return rows.filter((r) => String(r[key] ?? "").toLowerCase().includes(v));
}
