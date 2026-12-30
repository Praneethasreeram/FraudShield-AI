
from sqlalchemy import (
    Column,
    String,
    Enum,
    ForeignKey,
    DateTime,
    func
)
from sqlalchemy.dialects.mysql import BIGINT

from app.database import Base


class FraudAlert(Base):

    __tablename__ = "fraud_alerts"

    id = Column(BIGINT(unsigned=True), primary_key=True, autoincrement=True)

    analysis_id = Column(
        BIGINT(unsigned=True),
        ForeignKey("analysis_results.id", ondelete="CASCADE"),
        unique=True,
        nullable=False
    )

    severity = Column(
        Enum("MEDIUM", "HIGH"),
        nullable=False
    )

    created_at = Column(
        DateTime,
        nullable=False,
        server_default=func.current_timestamp()
    )
