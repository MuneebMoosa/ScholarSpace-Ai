from fastapi import FastAPI

from app.routers.auth import router as auth_router
from app.routers.branch import router as branch_router
from app.routers.module import router as module_router
from app.routers.resource import router as resource_router
from app.routers.scheme import router as scheme_router
from app.routers.semester import router as semester_router
from app.routers.subject import router as subject_router

app = FastAPI(
    title="ScholarSpace AI",
    version="1.0.0",
)

app.include_router(scheme_router)
app.include_router(branch_router)
app.include_router(semester_router)
app.include_router(subject_router)
app.include_router(module_router)
app.include_router(resource_router)
app.include_router(auth_router)


@app.get("/")
def root():
    return {"message": "Welcome to ScholarSpace AI"}


@app.get("/health")
def health():
    return {"status": "healthy", "project": "scholarspaceai"}
