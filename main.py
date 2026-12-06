
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="UT-VL API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restrict before production
    allow_methods=["GET"],
    allow_headers=["*"],
)

@app.get("/health")
def health():
    return {
        "status": "online",
        "service": "UT-VL API"
    }
