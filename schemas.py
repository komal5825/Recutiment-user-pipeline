from pydantic import BaseModel, EmailStr,  field_validator
from typing import Optional
from enum import Enum

# -------------------------------
# ENUM CLASSES (for clean choices) 
#Enums make your allowed values fixed and readable in the /docs Swagger UI.
#For example, when you hit the PATCH /status endpoint, the dropdown automatically shows:"Applied","Shortlisted","Selected","Rejected","On Hold"
# -------------------------------

class StatusEnum(str, Enum):
    applied = "Applied"
    shortlisted = "Shortlisted"
    selected = "Selected"
    rejected = "Rejected"
    on_hold = "On Hold"

class StageEnum(str, Enum):
    screening = "Screening"
    application_received = "Application Received"
    interview_scheduled = "Interview Scheduled"
    technical_round = "Technical Round"
    hr_round = "HR Round"
    offer_sent = "Offer Sent"
    hired = "Hired"

# -------------------------------
# BASE SCHEMA
# -------------------------------

class CandidateBase(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None #Automatically validates that the email looks valid (@ and domain included). #Pydantic has built-in types like EmailStr, HttpUrl, etc.
    contact: Optional[str] = None
    status: Optional[StatusEnum] = None
    stage: Optional[StageEnum] = None

    @field_validator("contact")
    def validate_contact(cls, v):
        if not v:
            return v
        
        # Remove spaces and hyphens
        v = v.replace(" ", "").replace("-", "")

        # Allow optional '+' at start
        if v.startswith("+"):
            num = v[1:]
        else:
            num = v

        if not num.isdigit():
            raise ValueError("Contact number must contain only digits (and optional leading '+').")
        if len(num) < 10 or len(num) > 15:
            raise ValueError("Contact number must be between 10 and 15 digits long.")
        
        return v

# -------------------------------
# SCHEMAS FOR REQUESTS
# -------------------------------

# When creating a new candidate (POST)
class CandidateCreate(CandidateBase):
    pass

# For updating only status
class StatusUpdate(BaseModel):
    status: StatusEnum

# For updating only stage
class StageUpdate(BaseModel):
    stage: StageEnum    # E.g., Screening, Technical, HR, etc.

# -------------------------------
# SCHEMAS FOR RESPONSE
# -------------------------------

class CandidateResponse(CandidateBase):
    id: int

    class Config:
        orm_mode = True ##Without this, FastAPI can’t read fields from ORM models like candidate.name or candidate.email.
        #It tells FastAPI how to convert SQLAlchemy model objects (from your DB) into Pydantic schema objects (JSON).
        # Enables compatibility with ORM objects (like SQLAlchemy models)