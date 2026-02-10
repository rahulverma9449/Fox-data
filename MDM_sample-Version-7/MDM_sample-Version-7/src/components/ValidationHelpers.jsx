export function validateField(field, value) {
  if (!value) return false;

  switch (field) {
    case "email":
      return /\S+@\S+\.\S+/.test(value);
    case "phone":
      return /^[0-9]{10}$/.test(value);
    case "age":
      return !isNaN(value) && Number(value) > 0 && Number(value) < 120;
    case "birth_date":
      return /^\d{2}\/\d{2}\/\d{4}$/.test(value); // dd/mm/yyyy
    default:
      return value.trim().length > 0;
  }
}
