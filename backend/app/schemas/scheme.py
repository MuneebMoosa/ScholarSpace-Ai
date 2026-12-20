from pydantic import BaseModel, ConfigDict


class SchemeResponse(BaseModel):
    id: int
    year: int

    model_config = ConfigDict(from_attributes=True)
