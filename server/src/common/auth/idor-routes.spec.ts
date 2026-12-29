import { ForbiddenException } from '@nestjs/common';
import type { Repository } from 'typeorm';
import type { InvestmentPortfolio } from 'src/common/entities/investment-portfolio.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { FindOneDocumentController } from 'src/modules/documents/features/findOneDocument/find-one-document.controller';
import { FindOnePortfolioController } from 'src/modules/portfolios/features/findOnePortfolio/find-one-portfolio.controller';
import { AssertPortfolioAccessHandler } from 'src/modules/portfolios/features/assertPortfolioAccess/assert-portfolio-access.handler';
import { ToggleActivePortfolioHandler } from 'src/modules/portfolios/features/toggleActiveStatus/toggle-active-portfolio.handler';
import type { DataSource } from 'typeorm';
import { CalculateFinancedController } from 'src/modules/simulations/features/calculateWithoutSelfFunding/calculate-financed.controller';
import type { CalculateFinancedHandler } from 'src/modules/simulations/features/calculateWithoutSelfFunding/calculate-financed.handler';
import { CalculateSelfFundingController } from 'src/modules/simulations/features/calculateWithSelfFunding/calculate-self-funding.controller';
import type { CalculateSelfFundingHandler } from 'src/modules/simulations/features/calculateWithSelfFunding/calculate-self-funding.handler';
import { SaveSimulationController } from 'src/modules/simulations/features/saveSimulation/save-simulation.controller';
import type { SaveSimulationHandler } from 'src/modules/simulations/features/saveSimulation/save-simulation.handler';
import { CalculatePortfolioReturnController } from 'src/modules/investments/features/calculatePortfolioReturn/calculate-portfolio-return.controller';
import type { CalculatePortfolioReturnHandler } from 'src/modules/investments/features/calculatePortfolioReturn/calculate-portfolio-return.handler';
import type { CreateSimulationDto } from 'src/modules/simulations/dto/create-simulation.dto';

const owner = {
  userId: 'owner-id',
  email: 'o@test.rs',
  role: 'individual',
  sessionId: 's1',
};
const stranger = {
  userId: 'other-id',
  email: 's@test.rs',
  role: 'business',
  sessionId: 's1',
};
const admin = {
  userId: 'admin-id',
  email: 'a@test.rs',
  role: 'admin',
  sessionId: 's1',
};

/** Loads one resource owned by `owner` and checks the three access cases. */
describe.each([
  ['GET /documents/:id', FindOneDocumentController],
  ['GET /portfolios/:id', FindOnePortfolioController],
])('%s', (_route, Controller) => {
  const resource = { id: 'res-1', user_id: owner.userId };
  const handler = { execute: jest.fn().mockResolvedValue(resource) };
  const controller = new (Controller as new (h: unknown) => {
    findOne: (id: string, user: typeof owner) => Promise<unknown>;
  })(handler);

  it('owner gets the resource', async () => {
    await expect(controller.findOne('res-1', owner)).resolves.toBe(resource);
  });

  it("another user's resource -> 403", async () => {
    await expect(controller.findOne('res-1', stranger)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('admin gets any resource', async () => {
    await expect(controller.findOne('res-1', admin)).resolves.toBe(resource);
  });

  it('missing resource stays 404', async () => {
    handler.execute.mockRejectedValueOnce(
      new EntityNotFoundException('Resurs'),
    );
    await expect(controller.findOne('x', owner)).rejects.toBeInstanceOf(
      EntityNotFoundException,
    );
  });
});

describe('AssertPortfolioAccessHandler', () => {
  const repo = { findOne: jest.fn() };
  const guard = new AssertPortfolioAccessHandler(
    repo as unknown as Repository<InvestmentPortfolio>,
  );

  beforeEach(() =>
    repo.findOne.mockResolvedValue({ id: 'p-1', user_id: owner.userId }),
  );

  it('owner passes', async () => {
    await expect(guard.execute('p-1', owner)).resolves.toBeUndefined();
  });

  it("another user's portfolio -> 403", async () => {
    await expect(guard.execute('p-1', stranger)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('admin passes', async () => {
    await expect(guard.execute('p-1', admin)).resolves.toBeUndefined();
  });

  it('missing portfolio -> 404', async () => {
    repo.findOne.mockResolvedValueOnce(null);
    await expect(guard.execute('p-x', owner)).rejects.toBeInstanceOf(
      EntityNotFoundException,
    );
  });
});

describe('Routes that receive a portfolioId', () => {
  const dto = { portfolioId: 'p-1' } as CreateSimulationDto;
  const forbidden = new ForbiddenException();

  const cases: Array<
    [string, (access: object, h: object) => () => Promise<unknown>]
  > = [
    [
      'POST /simulations/financed',
      (a, h) => () =>
        new CalculateFinancedController(
          h as CalculateFinancedHandler,
          a as AssertPortfolioAccessHandler,
        ).runFinancedSimulation(dto, stranger),
    ],
    [
      'POST /simulations/self-funding',
      (a, h) => () =>
        new CalculateSelfFundingController(
          h as CalculateSelfFundingHandler,
          a as AssertPortfolioAccessHandler,
        ).calculateSelfFunding(dto, stranger),
    ],
    [
      'POST /simulations/save',
      (a, h) => () =>
        new SaveSimulationController(
          h as SaveSimulationHandler,
          a as AssertPortfolioAccessHandler,
        ).saveSimulation(dto, stranger),
    ],
    [
      'GET /investments/:id/return-projection',
      (a, h) => () =>
        new CalculatePortfolioReturnController(
          h as CalculatePortfolioReturnHandler,
          a as AssertPortfolioAccessHandler,
        ).getPortfolioReturn('p-1', stranger),
    ],
  ];

  it.each(cases)(
    '%s checks ownership before calculating',
    async (_route, build) => {
      const access = { execute: jest.fn().mockRejectedValue(forbidden) };
      const handler = { execute: jest.fn() };

      await expect(build(access, handler)()).rejects.toBe(forbidden);
      expect(access.execute).toHaveBeenCalledWith('p-1', stranger);
      expect(handler.execute).not.toHaveBeenCalled();
    },
  );

  it.each(cases)('%s runs when access is granted', async (_route, build) => {
    const access = { execute: jest.fn().mockResolvedValue(undefined) };
    const handler = { execute: jest.fn().mockResolvedValue({ ok: true }) };

    await build(access, handler)();
    expect(handler.execute).toHaveBeenCalled();
  });
});

describe('PATCH /portfolios/:id/activate (already scoped by user_id)', () => {
  it("does not find another user's portfolio -> 404", async () => {
    const findOne = jest.fn().mockResolvedValue(null);
    const queryRunner = {
      connect: jest.fn(),
      startTransaction: jest.fn(),
      rollbackTransaction: jest.fn(),
      release: jest.fn(),
      manager: { findOne },
    };
    const dataSource = { createQueryRunner: () => queryRunner };
    const handler = new ToggleActivePortfolioHandler(
      dataSource as unknown as DataSource,
    );

    await expect(
      handler.execute('p-1', stranger.userId),
    ).rejects.toBeInstanceOf(EntityNotFoundException);
    expect(findOne).toHaveBeenCalledWith(expect.anything(), {
      where: { id: 'p-1', user_id: stranger.userId },
    });
    expect(queryRunner.rollbackTransaction).toHaveBeenCalled();
  });
});
