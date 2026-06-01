from pydantic import BaseModel

class Job(BaseModel):
    title: str
    organization: str
    region: str
    workType: str
    salary: int | None = None
    workTime: str | None = None
    description: str | None = None
