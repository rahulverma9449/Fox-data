from fastapi import APIRouter, HTTPException
from app.data.datasets import DATASETS
from app.data.errors import ERROR_RECORDS

router = APIRouter()

@router.get("/datasets")
def list_datasets():
    return DATASETS

@router.get("/datasets/{dataset_id}/errors")
def get_dataset_errors(dataset_id: int):
    if not any(d["id"] == dataset_id for d in DATASETS):
        raise HTTPException(status_code=404, detail="Dataset not found")

    rows = [e for e in ERROR_RECORDS if e["dataset_id"] == dataset_id]
    return {
        "rows": rows,
        "total": len(rows)
    }
