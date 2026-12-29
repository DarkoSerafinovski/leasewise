import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import {
  DocumentAudience,
  DocumentType,
} from '../../common/entities/document-types.entity';

export default class DocumentTypeSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const repository = dataSource.getRepository(DocumentType);

    const types = [
      {
        name: 'Lična karta',
        code: 'ID_CARD',
        is_mandatory: true,
        audience: DocumentAudience.INDIVIDUAL,
      },
      {
        name: 'PIB Potvrda',
        code: 'TAX_CERT',
        is_mandatory: true,
        audience: DocumentAudience.BUSINESS,
      },
      {
        name: 'Izvod iz APR',
        code: 'APR_EXTRACT',
        is_mandatory: false,
        audience: DocumentAudience.BUSINESS,
      },
      {
        name: 'Ugovor o zakupu',
        code: 'LEASE_AGR',
        is_mandatory: false,
        audience: DocumentAudience.ALL,
      },
      {
        name: 'Potvrda o prihodima',
        code: 'INCOME_CERT',
        is_mandatory: false,
        audience: DocumentAudience.INDIVIDUAL,
        proves_income: true,
      },
      {
        name: 'Bilans uspeha',
        code: 'INCOME_STATEMENT',
        is_mandatory: false,
        audience: DocumentAudience.BUSINESS,
        proves_income: true,
      },
    ];

    for (const type of types) {
      await repository.upsert(type, ['code']);
    }
    console.log('DocumentTypeSeeder: Seeded document types.');
  }
}
