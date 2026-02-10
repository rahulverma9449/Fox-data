from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes.datasets import router as datasets_router


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(datasets_router, prefix="/api")
