import {
  Injectable,
  Logger,
  type OnApplicationBootstrap,
  type OnApplicationShutdown,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { describeError } from 'src/common/logging/describe-error';
import { SyncEuriborHandler } from 'src/modules/index-rates/features/syncEuribor/sync-euribor.handler';
import { MonitorFinancingsHandler } from './monitor-financings.handler';

/** Da provera ne usporava pokretanje servera. */
const FIRST_RUN_MS = 60_000;
const REPEAT_MS = 6 * 60 * 60_000;

/** Prvo nove kamate, pa provera finansiranja sa njima. */
@Injectable()
export class MonitoringScheduler
  implements OnApplicationBootstrap, OnApplicationShutdown
{
  private readonly logger = new Logger(MonitoringScheduler.name);
  private readonly timers: NodeJS.Timeout[] = [];
  private isRunning = false;

  constructor(
    private readonly config: ConfigService,
    private readonly syncEuribor: SyncEuriborHandler,
    private readonly monitor: MonitorFinancingsHandler,
  ) {}

  onApplicationBootstrap(): void {
    if (!this.config.getOrThrow<boolean>('MONITORING_ENABLED')) return;
    this.timers.push(
      setTimeout(() => void this.run(), FIRST_RUN_MS),
      setInterval(() => void this.run(), REPEAT_MS),
    );
    // Tajmer sam ne drži proces otvorenim.
    for (const timer of this.timers) timer.unref();
  }

  onApplicationShutdown(): void {
    for (const timer of this.timers) clearTimeout(timer);
  }

  async run(): Promise<void> {
    if (this.isRunning) return;
    this.isRunning = true;
    try {
      await this.attempt('Osvežavanje EURIBOR-a', () =>
        this.syncEuribor.execute(),
      );
      await this.attempt('Provera finansiranja', () => this.monitor.execute());
    } finally {
      this.isRunning = false;
    }
  }

  private async attempt(
    name: string,
    job: () => Promise<unknown>,
  ): Promise<void> {
    try {
      await job();
    } catch (error) {
      this.logger.error(`${name} nije uspelo: ${describeError(error)}`);
    }
  }
}
