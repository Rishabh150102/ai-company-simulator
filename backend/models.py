import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, Float, DateTime, ForeignKey
from sqlalchemy import Uuid as UUID
from sqlalchemy.orm import relationship
from database import Base

class Company(Base):
    __tablename__ = "companies"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    # Supabase auth.users ID. We don't enforce an FK here because it's in the 'auth' schema.
    user_id = Column(UUID(as_uuid=True), index=True, unique=True, nullable=False)
    company_name = Column(String, index=True, nullable=False)
    
    cash = Column(Float, default=1000.0, nullable=False)
    interns = Column(Integer, default=0, nullable=False)
    juniors = Column(Integer, default=0, nullable=False)
    seniors = Column(Integer, default=0, nullable=False)
    upgrade_level = Column(Integer, default=1, nullable=False)
    company_value = Column(Float, default=1000.0, nullable=False)
    
    last_updated = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    transactions = relationship("Transaction", back_populates="company", cascade="all, delete-orphan")


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    company_id = Column(UUID(as_uuid=True), ForeignKey("companies.id", ondelete="CASCADE"), index=True, nullable=False)
    action_type = Column(String, nullable=False) # e.g. 'hire_intern', 'buy_upgrade'
    amount = Column(Float, nullable=False)
    
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    company = relationship("Company", back_populates="transactions")
