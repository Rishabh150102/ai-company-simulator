import urllib.request
import json
import os

url_query = "https://wpxaeeuylqxtiwhsyyrm.supabase.co/auth/v1/jwks?apikey=test"
try:
    req = urllib.request.Request(url_query)
    with urllib.request.urlopen(req) as response:
        print("Query works:", response.status)
except Exception as e:
    print("Query failed:", e)

url_headers = "https://wpxaeeuylqxtiwhsyyrm.supabase.co/auth/v1/jwks"
try:
    req = urllib.request.Request(url_headers, headers={"apikey": "test", "Authorization": "Bearer test"})
    with urllib.request.urlopen(req) as response:
        print("Headers work:", response.status)
except Exception as e:
    print("Headers failed:", e)
