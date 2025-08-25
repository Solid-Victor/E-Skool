import requests
import json

# Test the platform login endpoint
url = "http://localhost:8000/api/accounts/platform/login/"
data = {
    "email": "admin@schoolms.com",
    "password": "admin123"
}

print(f"Testing URL: {url}")
print(f"Request data: {json.dumps(data, indent=2)}")

try:
    response = requests.post(url, json=data, headers={'Content-Type': 'application/json'})
    print(f"Status Code: {response.status_code}")
    print(f"Response Headers: {dict(response.headers)}")
    print(f"Response: {response.text}")
except Exception as e:
    print(f"Error: {e}") 