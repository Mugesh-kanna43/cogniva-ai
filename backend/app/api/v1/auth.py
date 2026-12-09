from fastapi import APIRouter, Depends, status

from app.api.deps import get_current_user
from app.core.rate_limit import RateLimiter
from app.core.security import create_access_token
from app.schemas.auth import (
    TokenResponse,
    UserLoginRequest,
    UserRegisterRequest,
    UserResponse,
)
from app.services.auth_store import UserRecord, user_store

router = APIRouter(prefix="/auth", tags=["auth"])

auth_rate_limit = RateLimiter(max_requests=20, window_seconds=60, scope="auth")


def _to_user_response(user: UserRecord) -> UserResponse:
    return UserResponse(
        id=user.id,
        full_name=user.full_name,
        email=user.email,
        created_at=user.created_at,
    )


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(auth_rate_limit)],
    summary="Register a new user account",
)
def register(payload: UserRegisterRequest) -> UserResponse:
    user = user_store.create_user(
        full_name=payload.full_name,
        email=payload.email,
        password=payload.password,
    )
    return _to_user_response(user)


@router.post(
    "/login",
    response_model=TokenResponse,
    dependencies=[Depends(auth_rate_limit)],
    summary="Authenticate and issue JWT access token",
)
def login(payload: UserLoginRequest) -> TokenResponse:
    user = user_store.authenticate(email=payload.email, password=payload.password)
    token, expires_in = create_access_token(subject=str(user.id), email=user.email)
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        expires_in=expires_in,
    )


@router.get(
    "/me",
    response_model=UserResponse,
    summary="Return the authenticated user's profile",
)
def get_me(current_user: UserRecord = Depends(get_current_user)) -> UserResponse:
    return _to_user_response(current_user)
