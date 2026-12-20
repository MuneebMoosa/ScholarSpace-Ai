from pydantic import BaseModel, ConfigDict


class SubjectResponse(BaseModel):
    id: int
    scheme_id: int
    code: str
    name: str

    model_config = ConfigDict(from_attributes=True)
