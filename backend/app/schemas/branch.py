from pydantic import BaseModel, ConfigDict


class BranchResponse(BaseModel):
    id: int
    code: str
    name: str

    model_config = ConfigDict(from_attributes=True)

    