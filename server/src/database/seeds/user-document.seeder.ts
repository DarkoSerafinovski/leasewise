// server/src/database/seeds/user-document.seeder.ts
import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import {
  UserDocument,
  DocumentStatus,
} from '../../common/entities/user-document.entity';
import { User } from '../../common/entities/user.entity';
import { DocumentType } from '../../common/entities/document-types.entity';
import { faker } from '@faker-js/faker';

export default class UserDocumentSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<void> {
    const userRepo = dataSource.getRepository(User);
    const typeRepo = dataSource.getRepository(DocumentType);
    const docRepo = dataSource.getRepository(UserDocument);

    const users = await userRepo.find();
    const docTypes = await typeRepo.find();

    for (const user of users) {
      // Svakom korisniku dajemo 1-2 nasumična dokumenta
      const count = faker.number.int({ min: 1, max: 2 });

      for (let i = 0; i < count; i++) {
        const randomType = faker.helpers.arrayElement(docTypes);

        const doc = docRepo.create({
          user_id: user.id,
          doc_type_id: randomType.id,
          file_url: faker.internet.url() + '/doc.pdf',
          status: faker.helpers.enumValue(DocumentStatus),
        });

        await docRepo.save(doc);
      }
    }
    console.log('UserDocumentSeeder: Seeded user documents.');
  }
}
