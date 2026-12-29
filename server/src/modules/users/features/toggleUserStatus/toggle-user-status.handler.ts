import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/common/entities/user.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { SessionsService } from 'src/modules/sessions/sessions.service';
import { Repository } from 'typeorm';

@Injectable()
export class ToggleStatusHandler {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly sessions: SessionsService,
  ) {}

  async execute(id: string) {
    const user = await this.userRepo.findOne({ where: { id } });

    if (!user) {
      throw new EntityNotFoundException('Korisnik', id);
    }

    user.isActive = !user.isActive;
    await this.userRepo.manager.transaction(async (manager) => {
      await manager.save(user);
      // Posle ponovne aktivacije korisnik se prijavljuje iznova.
      if (!user.isActive) await this.sessions.endAll(user.id, manager);
    });

    return {
      success: true,
      message: `Korisnik je uspešno ${user.isActive ? 'aktiviran' : 'deaktiviran'}.`,
      currentStatus: user.isActive,
    };
  }
}
