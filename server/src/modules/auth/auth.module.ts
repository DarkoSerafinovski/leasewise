import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module';
import { AccountLinksModule } from '../account-links/account-links.module';
import { SessionsModule } from '../sessions/sessions.module';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './strategies/jwt.strategy';
import {
  LoginController,
  LOGIN_RATE_LIMIT,
} from './features/login/login.controller';
import { LoginHandler } from './features/login/login.handler';
import { GetProfileController } from './features/get-profile/get-profile.controller';
import { RefreshController } from './features/refresh/refresh.controller';
import { SessionsController } from './features/sessions/sessions.controller';
import { LogoutController } from './features/logout/logout.controller';
import { ForgotPasswordController } from './features/forgotPassword/forgot-password.controller';
import { ForgotPasswordHandler } from './features/forgotPassword/forgot-password.handler';
import { ResetPasswordController } from './features/resetPassword/reset-password.controller';
import { ResetPasswordHandler } from './features/resetPassword/reset-password.handler';
import { ConfirmEmailController } from './features/confirmEmail/confirm-email.controller';
import { ConfirmEmailHandler } from './features/confirmEmail/confirm-email.handler';
import { ResendConfirmationController } from './features/resendConfirmation/resend-confirmation.controller';
import { ResendConfirmationHandler } from './features/resendConfirmation/resend-confirmation.handler';
import { ChangePasswordController } from './features/changePassword/change-password.controller';
import { ChangePasswordHandler } from './features/changePassword/change-password.handler';
import { GoogleClient } from './features/google/google-client';
import { GoogleLoginHandler } from './features/google/google-login.handler';
import { GoogleSignupService } from './features/google/google-signup.service';
import { GoogleController } from './features/google/google.controller';
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    UsersModule,
    AccountLinksModule,
    SessionsModule,
    PassportModule,
    // Throttling applies only where a throttler guard is used.
    ThrottlerModule.forRoot([LOGIN_RATE_LIMIT]),
  ],
  controllers: [
    LoginController,
    RefreshController,
    SessionsController,
    LogoutController,
    GetProfileController,
    ForgotPasswordController,
    ResetPasswordController,
    ChangePasswordController,
    GoogleController,
    ConfirmEmailController,
    ResendConfirmationController,
  ],
  providers: [
    LoginHandler,
    ForgotPasswordHandler,
    ResetPasswordHandler,
    ChangePasswordHandler,
    GoogleClient,
    GoogleLoginHandler,
    GoogleSignupService,
    ConfirmEmailHandler,
    ResendConfirmationHandler,
    JwtStrategy,
  ],
  exports: [],
})
export class AuthModule {}
