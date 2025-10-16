from sqlalchemy import Column, Integer, String, Enum
from database import Base
import enum

# -------------------------------
# ENUMS (same as schemas)
# -------------------------------

class StatusEnum(str, enum.Enum):
    applied = "Applied"
    shortlisted = "Shortlisted"
    selected = "Selected"
    rejected = "Rejected"
    on_hold = "On Hold"

class StageEnum(str, enum.Enum):
    screening = "Screening"
    application_received = "Application Received"
    interview_scheduled = "Interview Scheduled"
    technical_round = "Technical Round"
    hr_round = "HR Round"
    offer_sent = "Offer Sent"
    hired = "Hired"

# -------------------------------
# MAIN MODEL (Database Table)
# -------------------------------

class Candidate(Base):
    __tablename__ = "candidates"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    status = Column(Enum(StatusEnum), default=StatusEnum.applied, nullable=False)
    stage = Column(Enum(StageEnum), default=StageEnum.application_received, nullable=False)
    contact = Column(String(15), nullable=True)  # Optional contact field

    def __repr__(self):
        return f"<Candidate(name={self.name}, email={self.email}, status={self.status}, stage={self.stage})>"
