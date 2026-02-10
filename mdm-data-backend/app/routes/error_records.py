from fastapi import APIRouter, Depends
from app.routes.error_records import router as error_records_router
@router.get("/counts/{dataset_id}")
def get_error_counts(dataset_id: int, db: Session = Depends(get_db)):
    repo = ErrorRecordRepository(db)
    return repo.get_error_counts(dataset_id)
