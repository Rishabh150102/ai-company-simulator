from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
import schemas
import services
from dependencies import get_db, get_current_user_id
import uuid

router = APIRouter(prefix="/companies", tags=["companies"])

@router.post("", response_model=schemas.CompanyResponse)
def create_company(
    company_in: schemas.CompanyCreate,
    db: Session = Depends(get_db),
    user_id: uuid.UUID = Depends(get_current_user_id)
):
    return services.create_company(db, user_id, company_in)

@router.get("/me", response_model=schemas.CompanyResponse)
def get_my_company(
    db: Session = Depends(get_db),
    user_id: uuid.UUID = Depends(get_current_user_id)
):
    return services.get_company_by_user_id(db, user_id)

@router.post("/me/transaction", response_model=schemas.TransactionResponse)
def make_transaction(
    req: schemas.TransactionRequest,
    db: Session = Depends(get_db),
    user_id: uuid.UUID = Depends(get_current_user_id)
):
    company = services.get_company_by_user_id(db, user_id)
    return services.process_transaction(db, company, req)
