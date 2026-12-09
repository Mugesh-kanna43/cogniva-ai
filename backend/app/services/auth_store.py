from dataclasses import dataclass
from datetime import datetime, timezone
from threading import Lock
from uuid import UUID, uuid4

from fastapi import HTTPException, status

from app.core.security import hash_password, verify_password


@dataclass(frozen=True)
class UserRecord:
    id: UUID
    full_name: str
    email: str
    hashed_password: str
    created_at: datetime


class InMemoryUserStore:
    """Temporary Phase 3 user repository; replaced by PostgreSQL SQLAlchemy in Phase 4."""

    def __init__(self) -> None:
        self._users_by_id: dict[UUID, UserRecord] = {}
        self._id_by_email: dict[str, UUID] = {}
        self._lock = Lock()

    def clear(self) -> None:
        with self._lock:
            self._users_by_id.clear()
            self._id_by_email.clear()

    def create_user(self, full_name: str, email: str, password: str) -> UserRecord:
        normalized_email = email.strip().lower()
        with self._lock:
            if normalized_email in self._id_by_email:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="An account with this email already exists.",
                )
            user = UserRecord(
                id=uuid4(),
                full_name=full_name.strip(),
                email=normalized_email,
                hashed_password=hash_password(password),
                created_at=datetime.now(timezone.utc),
            )
            self._users_by_id[user.id] = user
            self._id_by_email[normalized_email] = user.id
            return user

    def authenticate(self, email: str, password: str) -> UserRecord:
        normalized_email = email.strip().lower()
        with self._lock:
            user_id = self._id_by_email.get(normalized_email)
            user = self._users_by_id.get(user_id) if user_id else None

        if not user or not verify_password(password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password.",
                headers={"WWW-Authenticate": "Bearer"},
            )
        return user

    def get_by_id(self, user_id: UUID) -> UserRecord | None:
        with self._lock:
            return self._users_by_id.get(user_id)


user_store = InMemoryUserStore()
