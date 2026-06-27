from pydantic import BaseModel, ConfigDict, Field
from typing import List, Optional
from datetime import datetime
from uuid import UUID

# --- Company Schemas ---

class CompanyCreate(BaseModel):
    company_name: str = Field(..., min_length=1, max_length=100)

class CompanyResponse(BaseModel):
    id: UUID
    user_id: UUID
    company_name: str
    cash: float
    interns: int
    juniors: int
    seniors: int
    upgrade_level: int
    company_value: float
    last_updated: datetime
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

# --- Transaction Schemas ---

class TransactionRequest(BaseModel):
    action_type: str

class TransactionResponse(BaseModel):
    id: UUID
    company_id: UUID
    action_type: str
    amount: float
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

# --- Leaderboard Schemas ---

class LeaderboardEntry(BaseModel):
    rank: int
    company_name: str
    company_value: float
    upgrade_level: int

    model_config = ConfigDict(from_attributes=True)
