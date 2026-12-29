import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Public } from '../decorators/public.decorator';
import { RolesGuard } from './roles.guard';

class TestController {
  @Public()
  publicRoute() {}

  openRoute() {}

  @Roles('admin')
  adminRoute() {}

  @Roles('individual', 'business')
  clientRoute() {}
}

@Roles('admin')
class AdminOnlyController {
  anyRoute() {}
}

function contextFor(
  controller: new () => object,
  handler: string,
  user?: { role?: string },
): ExecutionContext {
  return {
    getHandler: () => controller.prototype[handler] as () => void,
    getClass: () => controller,
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  } as unknown as ExecutionContext;
}

describe('RolesGuard', () => {
  const guard = new RolesGuard(new Reflector());

  it('allows a @Public() route without a user', () => {
    expect(guard.canActivate(contextFor(TestController, 'publicRoute'))).toBe(
      true,
    );
  });

  it('allows a route without @Roles for any authenticated user', () => {
    expect(
      guard.canActivate(
        contextFor(TestController, 'openRoute', { role: 'individual' }),
      ),
    ).toBe(true);
  });

  it('rejects a user with the wrong role', () => {
    expect(
      guard.canActivate(
        contextFor(TestController, 'adminRoute', { role: 'individual' }),
      ),
    ).toBe(false);
  });

  it('allows a user with the required role', () => {
    expect(
      guard.canActivate(
        contextFor(TestController, 'adminRoute', { role: 'admin' }),
      ),
    ).toBe(true);
  });

  it('allows any of several listed roles', () => {
    expect(
      guard.canActivate(
        contextFor(TestController, 'clientRoute', { role: 'business' }),
      ),
    ).toBe(true);
    expect(
      guard.canActivate(
        contextFor(TestController, 'clientRoute', { role: 'admin' }),
      ),
    ).toBe(false);
  });

  it('rejects a @Roles route when there is no user', () => {
    expect(guard.canActivate(contextFor(TestController, 'adminRoute'))).toBe(
      false,
    );
  });

  it('applies class-level @Roles to every handler', () => {
    expect(
      guard.canActivate(
        contextFor(AdminOnlyController, 'anyRoute', { role: 'business' }),
      ),
    ).toBe(false);
    expect(
      guard.canActivate(
        contextFor(AdminOnlyController, 'anyRoute', { role: 'admin' }),
      ),
    ).toBe(true);
  });
});
