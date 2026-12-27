from app.services.rag import clean_text, split_text

def test_clean_text_removes_extra_spaces():
    assert clean_text("Hello    world") == "Hello world"

def test_split_text_returns_chunks():
    text = "A" * 1800
    chunks = split_text(text, size=700, overlap=100)
    assert len(chunks) >= 3
    assert all(chunks)
