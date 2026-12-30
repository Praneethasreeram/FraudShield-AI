from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.predict import router as predict_router
from app.config import ALLOWED_ORIGINS

app = FastAPI(
    title="FraudShield AI",
    description="Real-Time Payment Fraud Detection System",
    version="1.0.0"
)

# Allow the React frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(predict_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to FraudShield AI",
        "status": "Backend is running"
    }
 