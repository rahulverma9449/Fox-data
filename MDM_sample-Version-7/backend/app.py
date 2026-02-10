import json
from fastapi import FastAPI, HTTPException

app = FastAPI()

with open("Books.json", "r", encoding="utf-8") as f:
    BOOKS = json.load(f)  

@app.get("/books")
def get_books():
    return BOOKS

@app.get("/books/{book_id}")
def get_book(book_id: int):
    for b in BOOKS:
        if b.get("id") == book_id:
            return b
    raise HTTPException(status_code=404, detail="Book not found")

@app.get("/books/mybook")
def get_my_book():
    return {"title": "My Favorite Book", "author": "John Doe"}
