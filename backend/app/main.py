from fastapi import FastAPI

app = FastAPI(
    title="ScholarSpace AI",
    version="1.0.0",
)


@app.get("/")
def root():
    return {
        "message": "Welcome to ScholarSpace AI"
        }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "project": "scholarspaceai"
        }