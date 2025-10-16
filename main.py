from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware # Added for CORS
import models
from database import engine
from routes import candidates

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="HR Recruitment Pipeline") 

# --- CORS Configuration to allow frontend access ---
# This middleware allows the React frontend (which runs on a different port/origin)
# to communicate with this FastAPI backend.
origins = ["*"] # Allows all origins during development

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"], # Allows all HTTP methods (GET, POST, PATCH, DELETE)
    allow_headers=["*"], # Allows all headers in the request
)
# -------------------------------------------------

app.include_router(candidates.router)

@app.get("/")
def home():
    return {"message": "HR Recruitment Pipeline API is running!"}
