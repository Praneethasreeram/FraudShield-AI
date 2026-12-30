
from sqlalchemy import (
    Column,
    String,
    Numeric,
    Boolean,
    SmallInteger,
    DateTime,
    Enum,
    Index,
    func
)
from sqlalchemy.dialects.mysql import BIGINT

from app.database import Base


class Transaction(Base):

    __tablename__ = "transactions"

    id = Column(BIGINT(unsigned=True), primary_key=True, autoincrement=True)

    txn_ref = Column(String(24), unique=True, nullable=False)

    sender_name = Column(String(100), nullable=False)
    recipient_name = Column(String(100), nullable=False)
    recipient_id = Column(String(100), nullable=False)

    amount = Column(Numeric(12, 2), nullable=False)

    txn_type = Column(
        Enum("UPI", "BANK_TRANSFER", "WALLET"),
        nullable=False
    )

    is_new_recipient = Column(Boolean, nullable=False)
    txn_count_last_hour = Column(SmallInteger, nullable=False)

    is_unknown_device = Column(Boolean, nullable=False)
    is_collect_request = Column(Boolean, nullable=False)
    suspicious_contact = Column(Boolean, nullable=False)

    created_at = Column(
        DateTime,
        nullable=False,
        server_default=func.current_timestamp()
    )

    __table_args__ = (
        Index("idx_created", "created_at"),
    )
