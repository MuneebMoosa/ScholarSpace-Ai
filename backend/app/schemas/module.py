from pydantic import BaseModel, ConfigDict


class ModuleResponse(BaseModel):
    id: int
    subject_id: int
    number: int
    title: str | None

    model_config = ConfigDict(from_attributes=True)
    