import { Injectable } from '@nestjs/common';
import { ThrottlerException, ThrottlerGuard } from '@nestjs/throttler';

interface ThrottledRequest {
  user?: { userId?: string };
  ip?: string;
  ips?: string[];
}

/**
 * Rate limit po prijavljenom korisniku (globalni JwtAuthGuard već je postavio
 * `req.user`), a za anonimne zahteve po IP adresi. Tako jedan nalog ne može da
 * zaobiđe limit menjanjem IP-a, niti korisnici iza istog NAT-a dele isti limit.
 */
@Injectable()
export class UserThrottlerGuard extends ThrottlerGuard {
  protected getTracker(req: Record<string, unknown>): Promise<string> {
    const request = req as ThrottledRequest;
    const userId = request.user?.userId;
    if (userId) return Promise.resolve(`user:${userId}`);
    return Promise.resolve(`ip:${request.ips?.[0] ?? request.ip ?? 'unknown'}`);
  }

  protected throwThrottlingException(): Promise<void> {
    throw new ThrottlerException(
      'Previše zahteva u kratkom roku. Pokušajte ponovo za minut.',
    );
  }
}
