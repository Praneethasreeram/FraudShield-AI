
from pydantic import BaseModel, Field
from typing import Literal


class TransactionRequest(BaseModel):

    # Transaction identity
    sender_name: str = Field(min_length=1, max_length=100)
    recipient_name: str = Field(min_length=1, max_length=100)
    recipient_id: str = Field(min_length=1, max_length=100)

    # Payment details
    amount: float = Field(gt=0)
    txn_type: Literal["UPI", "BANK_TRANSFER", "WALLET"]

    # Fraud detection features
    is_new_recipient: int = Field(ge=0, le=1)
    txn_count_last_hour: int = Field(ge=0)
    is_unknown_device: int = Field(ge=0, le=1)
    is_collect_request: int = Field(ge=0, le=1)
    suspicious_contact: int = Field(ge=0, le=1)
