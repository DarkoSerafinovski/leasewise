import { DocumentAudience } from 'src/common/entities/document-types.entity';
import { UserRole } from 'src/common/entities/user.entity';

/** Vrste dokumenata koje uloga vidi i šalje; administrator vidi sve. */
export function audiencesForRole(role: string): DocumentAudience[] {
  switch (role as UserRole) {
    case UserRole.ADMIN:
      return Object.values(DocumentAudience);
    case UserRole.INDIVIDUAL:
      return [DocumentAudience.ALL, DocumentAudience.INDIVIDUAL];
    case UserRole.BUSINESS:
      return [DocumentAudience.ALL, DocumentAudience.BUSINESS];
    default:
      return [DocumentAudience.ALL];
  }
}
