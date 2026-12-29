import { JwtService } from '@nestjs/jwt';
import { GoogleSignupService } from './google-signup.service';

describe('GoogleSignupService', () => {
  const jwt = new JwtService({ secret: 'test' });
  const service = new GoogleSignupService(jwt);
  const identity = {
    googleId: 'g1',
    email: 'pera@gmail.com',
    firstName: 'Pera',
    lastName: 'Perić',
    isEmailOwner: true,
  };

  it('vraća podatke iz svog tokena', () => {
    expect(service.read(service.createToken(identity))).toEqual(identity);
  });

  it('odbija JWT sesije, tuđ potpis i prazno', () => {
    const forged = new JwtService({ secret: 'drugi' });
    for (const token of [
      jwt.sign({ sub: 'u1', sid: 's1' }),
      new GoogleSignupService(forged).createToken(identity),
      null,
    ]) {
      expect(() => service.read(token)).toThrow('istekla');
    }
  });
});
