
from sqlalchemy import (
    Column,
    String,
    Numeric,
    Boolean,
    Integer,
    JSON,
    Enum,
    ForeignKey,
    DateTime,
    func
)
from sqlalchemy.dialects.mysql import BIGINT

from app.database import Base


class AnalysisResult(Base):

    __tablename__ = "analysis_results"

    id = Column(BIGINT(unsigned=True), primary_key=True, autoincrement=True)

    transaction_id = Column(
        BIGINT(unsigned=True),
        ForeignKey("transactions.id", ondelete="CASCADE"),
        unique=True,
        nullable=False
    )

    ml_probability = Column(Numeric(6, 5), nullable=False)
    rule_score = Column(Integer, nullable=False)
    risk_score = Column(Integer, nullable=False)

    risk_level = Column(
        Enum("LOW", "MEDIUM", "HIGH"),
        nullable=False
    )

    model_prediction = Column(Boolean, nullable=False)

    reasons = Column(JSON, nullable=False)
    recommended_action = Column(String(500), nullable=False)

    model_version = Column(String(40), nullable=False)

    status = Column(
        Enum("COMPLETED", "FAILED"),
        nullable=False,
        default="COMPLETED"
    )

    created_at = Column(
        DateTime,
        nullable=False,
        server_default=func.current_timestamp()
    )
