import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { UpdateVehicleDto } from '../../update-asset/dtos/update-vehicle.dto';
import { CreateVehicleDto } from './create-vehicle.dto';

const messages = (dto: object) =>
  validateSync(dto).flatMap(({ constraints }) =>
    Object.values(constraints ?? {}),
  );

describe('Karoserija pri unosu vozila', () => {
  it('obavezna je pri unosu i mora biti poznata', () => {
    for (const body_type of [undefined, '', 'raketa']) {
      expect(
        messages(plainToInstance(CreateVehicleDto, { body_type })),
      ).toEqual(['Izaberite karoseriju vozila.']);
    }
    expect(
      messages(plainToInstance(CreateVehicleDto, { body_type: 'wagon' })),
    ).toEqual([]);
  });

  it('pri izmeni može da se izostavi, ali ne i da bude nepoznata', () => {
    expect(messages(plainToInstance(UpdateVehicleDto, {}))).toEqual([]);
    expect(
      messages(plainToInstance(UpdateVehicleDto, { body_type: 'raketa' })),
    ).toHaveLength(1);
  });
});
