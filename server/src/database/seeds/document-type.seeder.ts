import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { DocumentType } from '../../common/entities/document-types.entity';

export default class DocumentTypeSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const repository = dataSource.getRepository(DocumentType);

    const types = [
      { name: 'Lična karta', code: 'ID_CARD', is_mandatory: true },
      { name: 'PIB Potvrda', code: 'TAX_CERT', is_mandatory: true },
      { name: 'Izvod iz APR', code: 'APR_EXTRACT', is_mandatory: false },
      { name: 'Ugovor o zakupu', code: 'LEASE_AGR', is_mandatory: false },
    ];

    for (const type of types) {
      await repository.upsert(type, ['code']);
    }
    console.log('DocumentTypeSeeder: Seeded document types.');
  }
}
