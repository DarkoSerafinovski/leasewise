import type { Repository } from 'typeorm';
import {
  DocumentAudience,
  type DocumentType,
} from 'src/common/entities/document-types.entity';
import { audiencesForRole } from './document-audience';
import { FindAllDocumentTypesHandler } from './features/findAllDocumentTypes/find-all-document-types.handler';

describe('audiencesForRole', () => {
  it.each([
    ['individual', ['all', 'individual']],
    ['business', ['all', 'business']],
    ['admin', ['all', 'individual', 'business']],
    ['nepoznata', ['all']],
  ])('%s vidi %j', (role, expected) => {
    expect(audiencesForRole(role)).toEqual(expected);
  });

  it('spisak vrsta se filtrira po ulozi', async () => {
    const find = jest.fn().mockResolvedValue([]);
    const handler = new FindAllDocumentTypesHandler({
      find,
    } as unknown as Repository<DocumentType>);

    await handler.execute('business');

    const [options] = find.mock.calls[0] as [
      { where: { audience: { value: DocumentAudience[] } } },
    ];
    expect(options.where.audience.value).toEqual(['all', 'business']);
  });
});
