import {
  type Inquiry,
  InquiryStatus,
} from 'src/common/entities/inquiry.entity';
import type { Notification } from 'src/common/entities/notification.entity';

export type InquiryEvent = 'new' | 'withdrawn';
export type Message = Pick<Notification, 'title' | 'body'>;

/** Kratka oznaka po kojoj kuća nalazi upit i posle povlačenja, bez imena. */
export const getInquiryNumber = (id: string) => id.slice(0, 8).toUpperCase();

/**
 * Poruka za kuću. Ide i emailom, pa u njoj nema podataka o kupcu: oni se vide
 * samo posle prijave.
 */
export function describeForPartner(
  { id, vehicle_name }: Pick<Inquiry, 'id' | 'vehicle_name'>,
  event: InquiryEvent,
): Message {
  const label = `Upit ${getInquiryNumber(id)}, ${vehicle_name}`;
  return event === 'new'
    ? {
        title: 'Stigao je nov upit',
        body: `${label}. Kontakt i uslovi su na vašem nalogu.`,
      }
    : {
        title: 'Kupac je povukao upit',
        body: `${label}. Podaci su obrisani sa sajta. Ako ste ih sačuvali kod sebe, obrišite ih i tamo.`,
      };
}

/** Poruka za kupca; povratak na „nov“ se ne javlja. */
export function describeStatus(
  status: InquiryStatus,
  providerName: string,
  vehicleName: string,
): Message | null {
  switch (status) {
    case InquiryStatus.NEW:
      return null;
    case InquiryStatus.CONTACTED:
      return {
        title: `${providerName}: upit je u obradi`,
        body: `${vehicleName}: kuća je označila da vas je kontaktirala. Ako vam se niko nije javio, proverite i neželjenu poštu.`,
      };
    case InquiryStatus.OFFER_SENT:
      return {
        title: `${providerName}: ponuda je poslata`,
        body: `${vehicleName}: ponudu dobijate direktno od kuće. Uporedite je sa uslovima iz upita.`,
      };
    case InquiryStatus.WON:
      return {
        title: `${providerName}: upit je zaključen`,
        body: `${vehicleName}: kuća je označila da ste se dogovorili. Kada potpišete ugovor, otplatu možete da pratite na strani „Moje finansiranje“.`,
      };
    case InquiryStatus.REJECTED:
      return {
        title: `${providerName}: upit nije prihvaćen`,
        body: `${vehicleName}: isto vozilo možete da uporedite sa ponudama drugih kuća.`,
      };
  }
}
