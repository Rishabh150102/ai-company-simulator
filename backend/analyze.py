import os
from dotenv import dotenv_values
import urllib.request
import urllib.error

env_vars = dotenv_values(".env")
supa_url = env_vars.get("SUPABASE_URL", "")
supa_anon = env_vars.get("SUPABASE_ANON_KEY", "")
supa_jwt = env_vars.get("SUPABASE_JWT_SECRET", "")

print("=== STEP 1: ENV VARS ===")
print(f"SUPABASE_URL={supa_url}")
print(f"SUPABASE_ANON_KEY={supa_anon[:5]}...{supa_anon[-5:]}" if supa_anon else "None")
print(f"SUPABASE_JWT_SECRET={supa_jwt[:3]}...{supa_jwt[-3:]}" if supa_jwt else "None")

jwks_url_1 = f"{supa_url.rstrip('/')}/auth/v1/jwks"
jwks_url_2 = f"{supa_url.rstrip('/')}/auth/v1/.well-known/jwks.json"

print("\n=== STEP 2: JWKS URLS ===")
print(f"URL 1: {jwks_url_1}")
print(f"URL 2: {jwks_url_2}")

print("\n=== STEP 3: HTTP REQUESTS ===")
headers = {"apikey": supa_anon, "Authorization": f"Bearer {supa_anon}"}

for url in [jwks_url_1, jwks_url_2]:
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req) as response:
            print(f"\nURL: {url}")
            print(f"Status: {response.status}")
            print(f"Body: {response.read()[:100]}...")
    except urllib.error.HTTPError as e:
        print(f"\nURL: {url}")
        print(f"Status: {e.code}")
    except Exception as e:
        print(f"\nURL: {url}")
        print(f"Error: {e}")
