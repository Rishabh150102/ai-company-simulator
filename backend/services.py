from datetime import datetime, timezone
from fastapi import HTTPException
from sqlalchemy.orm import Session
import models, schemas
import uuid

# Constants
COST_INTERN = 100.0
COST_JUNIOR = 500.0
COST_SENIOR = 2000.0
BASE_UPGRADE_COST = 5000.0

def _get_total_upgrade_value(level: int) -> float:
    # Upgrade to level 2 costs 5000*1, level 3 costs 5000*2
    value = 0.0
    for i in range(1, level):
        value += BASE_UPGRADE_COST * i
    return value

def update_offline_revenue(company: models.Company, force: bool = False) -> bool:
    now = datetime.now(timezone.utc)
    # Calculate minutes elapsed
    if company.last_updated.tzinfo is None:
        last_updated = company.last_updated.replace(tzinfo=timezone.utc)
    else:
        last_updated = company.last_updated
        
    delta = now - last_updated
    minutes_elapsed = delta.total_seconds() / 60.0

    if minutes_elapsed <= 0:
        return False

    # Calculate rate
    rate_per_minute = (company.interns * 1.0) + (company.juniors * 5.0) + (company.seniors * 15.0)
    multiplier = 1.0 + ((company.upgrade_level - 1) * 0.5)
    final_rate = rate_per_minute * multiplier
    
    # Add revenue
    earned = final_rate * minutes_elapsed

    # Optimization: avoid writes if no meaningful revenue is earned, unless forced (e.g., during a transaction)
    if earned < 0.01 and not force:
        return False

    company.cash += earned
    company.last_updated = now

    # Always recalculate company value when we update cash
    total_employee_value = (company.interns * COST_INTERN) + (company.juniors * COST_JUNIOR) + (company.seniors * COST_SENIOR)
    total_upgrade_value = _get_total_upgrade_value(company.upgrade_level)
    company.company_value = company.cash + total_employee_value + total_upgrade_value
    
    return True

def get_company_by_user_id(db: Session, user_id: uuid.UUID) -> models.Company:
    company = db.query(models.Company).filter(models.Company.user_id == user_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    
    # Calculate lazy evaluation revenue
    if update_offline_revenue(company):
        db.commit()
        db.refresh(company)
    return company

def create_company(db: Session, user_id: uuid.UUID, company_in: schemas.CompanyCreate) -> models.Company:
    # Check if user already has a company
    existing = db.query(models.Company).filter(models.Company.user_id == user_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="User already has a company")
        

    company = models.Company(
        user_id=user_id,
        company_name=company_in.company_name,
        cash=1000.0,
        company_value=1000.0,
        upgrade_level=1
    )
    db.add(company)
    db.commit()
    db.refresh(company)
    return company

def process_transaction(db: Session, company: models.Company, req: schemas.TransactionRequest) -> schemas.TransactionResponse:
    try:
        # 0. Acquire a row-level lock to prevent concurrent double-spending
        locked_company = db.query(models.Company).with_for_update().populate_existing().filter(models.Company.id == company.id).first()
        if not locked_company:
            raise HTTPException(status_code=404, detail="Company not found")
            
        # 1. Update revenue first using the safely locked row
        update_offline_revenue(locked_company, force=True)
        
        # 2. Determine cost and perform action
        cost = 0.0
        action = req.action_type
        
        if action == "hire_intern":
            cost = COST_INTERN
            if locked_company.cash < cost:
                raise HTTPException(status_code=400, detail="Insufficient funds")
            locked_company.cash -= cost
            locked_company.interns += 1
        elif action == "hire_junior":
            cost = COST_JUNIOR
            if locked_company.cash < cost:
                raise HTTPException(status_code=400, detail="Insufficient funds")
            locked_company.cash -= cost
            locked_company.juniors += 1
        elif action == "hire_senior":
            cost = COST_SENIOR
            if locked_company.cash < cost:
                raise HTTPException(status_code=400, detail="Insufficient funds")
            locked_company.cash -= cost
            locked_company.seniors += 1
        elif action == "buy_upgrade":
            cost = BASE_UPGRADE_COST * locked_company.upgrade_level
            if locked_company.cash < cost:
                raise HTTPException(status_code=400, detail="Insufficient funds")
            locked_company.cash -= cost
            locked_company.upgrade_level += 1
        else:
            raise HTTPException(status_code=400, detail="Invalid action type")

        # Update company value since stats changed
        total_employee_value = (locked_company.interns * COST_INTERN) + (locked_company.juniors * COST_JUNIOR) + (locked_company.seniors * COST_SENIOR)
        total_upgrade_value = _get_total_upgrade_value(locked_company.upgrade_level)
        locked_company.company_value = locked_company.cash + total_employee_value + total_upgrade_value

        # 3. Create transaction record
        tx = models.Transaction(
            company_id=locked_company.id,
            action_type=action,
            amount=cost
        )
        db.add(tx)
        
        db.commit()
        db.refresh(tx)
        
        return tx
    except Exception as e:
        db.rollback()
        raise

def get_leaderboard(db: Session, limit: int = 50) -> list[schemas.LeaderboardEntry]:
    companies = db.query(models.Company).order_by(models.Company.company_value.desc()).limit(limit).all()
    leaderboard = []
    for idx, c in enumerate(companies):
        leaderboard.append(schemas.LeaderboardEntry(
            rank=idx + 1,
            company_name=c.company_name,
            company_value=c.company_value,
            upgrade_level=c.upgrade_level
        ))
    return leaderboard
