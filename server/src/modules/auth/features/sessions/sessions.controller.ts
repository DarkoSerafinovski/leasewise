import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import { assertOwnerOrAdmin } from 'src/common/auth/ownership';
import type { ActiveUserData } from 'src/common/entities/user.entity';
import { SessionsService } from 'src/modules/sessions/sessions.service';
import { CurrentUser } from '../../decorators/current-user.decorator';

/** Uređaji na kojima je korisnik prijavljen. */
@Controller('auth/sessions')
export class SessionsController {
  constructor(private readonly sessions: SessionsService) {}

  @Get()
  async findMine(@CurrentUser() user: ActiveUserData) {
    const sessions = await this.sessions.findActive(user.userId);
    const views = sessions.map((session) => ({
      id: session.id,
      device: session.device,
      startedAt: session.created_at,
      // Sesija se obnavlja na 15 minuta, pa je ovo tačno do na toliko.
      lastUsedAt: session.rotated_at ?? session.created_at,
      isCurrent: session.id === user.sessionId,
    }));
    // Ovaj uređaj je uvek prvi.
    return views.sort((a, b) => Number(b.isCurrent) - Number(a.isCurrent));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async end(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: ActiveUserData,
  ): Promise<void> {
    const session = await this.sessions.findOneOrFail(id);
    assertOwnerOrAdmin(user, session.user_id);
    await this.sessions.endById(id);
  }
}
