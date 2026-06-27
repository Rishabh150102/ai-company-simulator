from typing import Generator
from fastapi import HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import jwt
from jwt import PyJWKClient
import uuid
from database import SessionLocal
from config import settings

security = HTTPBearer()

def get_db() -> Generator:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_current_user_id(credentials: HTTPAuthorizationCredentials = Depends(security)) -> uuid.UUID:
    token = credentials.credentials
    
    try:
        unverified_header = jwt.get_unverified_header(token)
        alg = unverified_header.get("alg", "HS256")
    except Exception as e:
        raise HTTPException(status_code=401, detail="Invalid token format")

    if alg in ["RS256", "ES256"]:
        if not settings.SUPABASE_URL:
            raise HTTPException(status_code=500, detail="SUPABASE_URL environment variable is required for asymmetric JWT verification.")
            
        jwks_url = f"{settings.SUPABASE_URL.rstrip('/')}/auth/v1/.well-known/jwks.json"
        
        try:
            jwks_client = PyJWKClient(jwks_url)
            signing_key = jwks_client.get_signing_key_from_jwt(token)
            secret_or_key = signing_key.key
        except Exception as e:
            raise HTTPException(status_code=401, detail=f"Key selection failed: {e}")
    else:
        secret_or_key = settings.SUPABASE_JWT_SECRET

    try:
        payload = jwt.decode(
            token, 
            secret_or_key, 
            algorithms=[alg], 
            audience="authenticated"
        )
        
        user_id = payload.get("sub")
        if not user_id:
            raise ValueError("Missing subject")
            
        return uuid.UUID(user_id)
        
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidSignatureError:
        raise HTTPException(status_code=401, detail="Invalid token signature")
    except jwt.InvalidAudienceError:
        raise HTTPException(status_code=401, detail="Invalid token audience")
    except jwt.PyJWTError as e:
        raise HTTPException(status_code=401, detail=f"JWT Validation failed: {e}")
    except ValueError:
        raise HTTPException(status_code=401, detail="Invalid user ID format in token")
