from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import SQLModel, Field, Session, create_engine, select
from typing import Optional
from pydantic import BaseModel

# Models
class Patient(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    age: int
    contact: str

class PatientCreate(BaseModel):
    name: str
    age: int
    contact: str

app = FastAPI()

# CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# SQLite database
sqlite_file = "patients.db"
engine = create_engine(f"sqlite:///{sqlite_file}", echo=True)
SQLModel.metadata.create_all(engine)

@app.post("/api/patients/")
async def create_patient(patient: PatientCreate):
    with Session(engine) as session:
        db_patient = Patient(**patient.dict())
        session.add(db_patient)
        session.commit()
        session.refresh(db_patient)
        return db_patient

@app.get("/api/patients/")
async def get_patients():
    with Session(engine) as session:
        patients = session.exec(select(Patient)).all()
        return patients

@app.delete("/api/patients/{patient_id}")
async def delete_patient(patient_id: int):
    with Session(engine) as session:
        patient = session.get(Patient, patient_id)
        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")
        session.delete(patient)
        session.commit()
        return {"message": "deleted"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
