from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
import schemas
import services
from dependencies import get_db

router = APIRouter(prefix="/leaderboard", tags=["leaderboard"])

@router.get("", response_model=List[schemas.LeaderboardEntry])
def get_leaderboard(db: Session = Depends(get_db)):
    return services.get_leaderboard(db, limit=50)
