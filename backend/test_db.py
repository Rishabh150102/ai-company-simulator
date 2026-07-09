import sys
import uuid
import random
import string
from database import SessionLocal
from models import Company
from sqlalchemy.exc import SQLAlchemyError
from config import settings

try:
    from supabase import create_client, Client
except ImportError:
    print("Please install supabase python client: pip install supabase")
    sys.exit(1)

def test_db():
    if not settings.SUPABASE_URL or not settings.SUPABASE_ANON_KEY:
        print("Missing SUPABASE_URL or SUPABASE_ANON_KEY in .env")
        return

    # Initialize Supabase client
    supabase: Client = create_client(settings.SUPABASE_URL, settings.SUPABASE_ANON_KEY)
    
    # Generate a random user for testing
    random_str = ''.join(random.choices(string.ascii_lowercase + string.digits, k=8))
    email = f"testuser_{random_str}@example.com"
    password = "TestPassword123!"
    
    print(f"Signing up new user with email: {email}...")
    
    try:
        # Sign up user using Supabase Auth
        auth_response = supabase.auth.sign_up({
            "email": email,
            "password": password
        })
        
        user = auth_response.user
        if not user:
            print("Failed to sign up user.")
            return
            
        test_user_id = uuid.UUID(user.id)
        print(f"SUCCESS! Signed up user in Supabase Auth with ID: {test_user_id}")
        
    except Exception as e:
        print(f"FAILED to sign up to Supabase Auth: {e}")
        return

    # Now create the company using the real authenticated user's ID
    db = SessionLocal()
    company_name = f"Test Company {str(test_user_id)[:8]}"
    
    new_company = Company(
        user_id=test_user_id,
        company_name=company_name
    )
    
    try:
        db.add(new_company)
        db.commit()
        db.refresh(new_company)
        print(f"SUCCESS! Created company ID: {new_company.id}, Name: {new_company.company_name} in backend DB.")
        
        # We are leaving the data in the DB so you can see it in Supabase!
        # Cleanup code is commented out below:
        # db.delete(new_company)
        # db.commit()
        # print("SUCCESS! Cleaned up test company from Supabase.")
    except SQLAlchemyError as e:
        print(f"FAILED to save to backend DB: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    test_db()
