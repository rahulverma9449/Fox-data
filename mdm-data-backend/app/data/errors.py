from datetime import date, datetime, timedelta
import random

FIRST_NAMES = [
    "James","Sophia","Liam","Olivia","Mason","Ava","Ethan","Isabella","Logan","Mia",
    "Lucas","Charlotte","Noah","Amelia","Elijah","Harper","Benjamin","Ella","Henry","Aria"
]

LAST_NAMES = [
    "Walker","Garcia","Smith","Johnson","Brown","Davis","Miller","Wilson","Moore","Taylor",
    "Anderson","Thomas","Jackson","White","Harris","Martin","Thompson","Martinez","Clark","Lewis"
]

COUNTRY_NAMES = ["USA", "India", "Canada", "Germany", "France", "Australia", "UK"]
STATES = ["CA", "NY", "TX", "FL", "MI", "WA", "BC", "DL", "MH"]

ERROR_MESSAGES = [
    "Incorrect Country Code",
    "Invalid Phone Number",
    "Invalid Country Name",
    "Invalid State",
    "First Name Contains Numbers",
    "Last Name Contains Special Characters",
    "Phone Number Too Short",
    "Phone Number Too Long",
    "Missing Required Fields",
]

def random_incorrect_country_code():
    # Mostly incorrect values
    return random.choice(["+2", "+3", "+19", "++1", "+001", "ABC", ""])

def random_incorrect_country_name():
    return random.choice(["USAA", "Indi$", "Canaada", "Germeny", "", "123", "U-K"])

def random_incorrect_phone():
    return random.choice(["12345", "99999999999999", "abc12345", "!!@@##$$", ""])

def random_incorrect_state():
    return random.choice(["XX", "123", "", "!!", "??", "M1"])

def generate_error_record(id):
    fn = random.choice(FIRST_NAMES)
    ln = random.choice(LAST_NAMES)

    # Random error type
    err_type = random.choice(ERROR_MESSAGES)

    # Pick incorrect data based on error type
    if err_type == "Incorrect Country Code":
        cc = random_incorrect_country_code()
        cn = random.choice(COUNTRY_NAMES)
        phone = f"98{random.randint(10000000, 99999999)}"
        state = random.choice(STATES)

    elif err_type == "Invalid Country Name":
        cc = "+1"
        cn = random_incorrect_country_name()
        phone = f"98{random.randint(10000000, 99999999)}"
        state = random.choice(STATES)

    elif err_type == "Invalid Phone Number":
        cc = "+1"
        cn = random.choice(COUNTRY_NAMES)
        phone = random_incorrect_phone()
        state = random.choice(STATES)

    elif err_type == "Invalid State":
        cc = "+1"
        cn = random.choice(COUNTRY_NAMES)
        phone = f"98{random.randint(10000000, 99999999)}"
        state = random_incorrect_state()

    elif err_type == "First Name Contains Numbers":
        fn = fn + str(random.randint(1, 99))
        cc = "+1"
        cn = random.choice(COUNTRY_NAMES)
        phone = f"98{random.randint(10000000, 99999999)}"
        state = random.choice(STATES)

    elif err_type == "Last Name Contains Special Characters":
        ln = ln + random.choice(["@", "#", "%", "$"])
        cc = "+1"
        cn = random.choice(COUNTRY_NAMES)
        phone = f"98{random.randint(10000000, 99999999)}"
        state = random.choice(STATES)

    elif err_type == "Phone Number Too Short":
        cc = "+1"
        cn = random.choice(COUNTRY_NAMES)
        phone = "1234"
        state = random.choice(STATES)

    elif err_type == "Phone Number Too Long":
        cc = "+1"
        cn = random.choice(COUNTRY_NAMES)
        phone = "9999999999999"
        state = random.choice(STATES)

    else:  # Missing fields
        cc = ""
        cn = ""
        phone = ""
        state = ""

    # Date logic
    error_observed = date(2025, 11, random.randint(1, 28))
    updated_at = datetime(2025, 11, random.randint(1, 28), random.randint(0, 23), random.randint(0, 59))
    error_age = (date(2025, 11, 30) - error_observed).days

    return {
        "id": id,
        "dataset_id": 1,
        "first_name": fn,
        "last_name": ln,
        "country_code": cc,
        "country_name": cn,
        "phone": phone,
        "state": state,
        "error_observed": error_observed,
        "error_age": error_age,
        "updated_at": updated_at,
        "error_message": err_type,
    }

 
ERROR_RECORDS = [generate_error_record(i) for i in range(1, 101)]

print(len(ERROR_RECORDS))
