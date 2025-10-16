#APIRouter: lets you create modular routes (like /candidates) instead of putting everything in main.py.
#Depends: dependency injection — used here for getting a database session automatically for each request. 
##Session: represents a database connection session in SQLAlchemy ORM.
#SessionLocal: your custom session factory defined in database.py.
from fastapi import APIRouter, Depends, HTTPException , Body 
from sqlalchemy.orm import Session
import models, schemas
from database import SessionLocal
from typing import List , Union

router = APIRouter(prefix="/candidates", tags=["Candidates"])
#prefix="/candidates" → all endpoints in this file will start with /candidates

# Dependency to get DB session; ensures:A new DB connection is made per request.

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close() # Automatically closed afterward (good for performance and avoiding leaks).

# Create a new candidate
''' ✅ Flow:
FastAPI automatically validates input with CandidateCreate schema.
Checks if a candidate with the same email already exists.
Creates and saves a new candidate.
Returns candidate data in CandidateResponse schema format. 
Convert single input to a list for consistent processing.
Loop through the list and check for existing emails.
Raise HTTPException immediately if any duplicate is found.
Return list of added candidates, even if only one was added.'''

@router.post("/", response_model=List[schemas.CandidateResponse])
def create_candidate(
    candidates: Union[schemas.CandidateCreate, List[schemas.CandidateCreate]],
    #Union[Single, List] allows both single candidate object and list of objects in request body
    db: Session = Depends(get_db)
):
    # Ensure we always work with a list
    if not isinstance(candidates, list):
        candidates = [candidates]

    added_candidates = []

    for candidate in candidates:
        # Check if email already exists
        existing = db.query(models.Candidate).filter(models.Candidate.email == candidate.email).first()
        if existing:
            raise HTTPException(status_code=400, detail=f"Candidate with email {candidate.email} already exists.")
        
        # Add new candidate
        candidate_data = candidate.dict(exclude_unset=True)
         # Apply default stage/status if not provided
        if "status" not in candidate_data or candidate_data["status"] is None:
            candidate_data["status"] = schemas.StatusEnum.applied
        if "stage" not in candidate_data or candidate_data["stage"] is None:
            candidate_data["stage"] = schemas.StageEnum.screening
        if "contact" not in candidate_data:
            candidate_data["contact"] = None  # Optional field

        # Create new candidate
        new_candidate = models.Candidate(**candidate_data)

        db.add(new_candidate)
        db.commit()
        db.refresh(new_candidate)
        added_candidates.append(new_candidate)

    return added_candidates


# List all candidates; Simple list route to get all candidates.
@router.get("/", response_model=list[schemas.CandidateResponse])
def list_candidates(db: Session = Depends(get_db)):
    return db.query(models.Candidate).all()


#--------------------------
# Update candidate status 
#--------------------------
''' ✅ Flow:
Accepts a JSON body with the new status like {"status": "Interviewed"}.
Looks up the candidate by ID.
Updates their status column.
Commits and returns the updated record.'''

@router.patch("/{candidate_id}/status")
def update_status(candidate_id: int, status_update: schemas.StatusUpdate, db: Session = Depends(get_db)):
    candidate = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    candidate.status = status_update.status
    db.commit()
    db.refresh(candidate)
    return {"message": "Status updated", "candidate": candidate}

# Update candidate stage 
#Similar to status update but for the interview stage (e.g., Screening, Technical, HR).
@router.patch("/{candidate_id}/stage")
def update_stage(candidate_id: int, stage_update: schemas.StageUpdate, db: Session = Depends(get_db)):
    candidate = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    candidate.stage = stage_update.stage
    db.commit()
    db.refresh(candidate)
    return {"message": "Stage updated", "candidate": candidate} 

@router.delete("/{candidate_id}")
def delete_candidate(candidate_id: int, db: Session = Depends(get_db)):
    candidate = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    db.delete(candidate)
    db.commit()
    return {"message": "Candidate deleted successfully"}


#--------------------------
# Update candidate info (name, email, contact)
#-------------------------- 
''' ✅ Flow:
Partial updates: Only updates fields provided in the request body.
Duplicate email protection: Prevents changing email to one that already exists.
Does not touch stage or status, which are handled separately via existing endpoints.
Works well with automation workflow, so HR can fix mistakes without breaking pipeline stages.'''

@router.patch("/{candidate_id}")
def update_candidate_info(
    candidate_id: int,
    candidate_update: schemas.CandidateCreate,
    db: Session = Depends(get_db)
):
    candidate = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    
    update_data = candidate_update.dict(exclude_unset=True)

    # Update fields only if they are present
    if "name" in update_data:
        candidate.name = update_data["name"]

    if "email" in update_data and update_data["email"] != candidate.email:
        # Check for duplicate
        existing = db.query(models.Candidate).filter(
            models.Candidate.email == update_data["email"],
            models.Candidate.id != candidate_id
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail="Email already exists")
        candidate.email = update_data["email"]

    if "contact" in update_data:
        candidate.contact = update_data["contact"]

    if "status" in update_data:
        candidate.status = update_data["status"]

    if "stage" in update_data:
        candidate.stage = update_data["stage"]

    db.commit()
    db.refresh(candidate)
    return {"message": "Candidate info updated", "candidate": candidate}
