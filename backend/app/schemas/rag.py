from typing import Literal

from pydantic import BaseModel


class VisualExtraction(BaseModel):
    category: Literal[
        "ignore",
        "text_only",
        "preserve_visual",
        "uncertain",
    ]
    visual_type: str
    content: str
    reason: str


class PageFigure(VisualExtraction):
    box_2d: list[int]


class PageExtraction(BaseModel):
    content: str
    tables: list[str]
    formulas: list[str]
    figures: list[PageFigure]
