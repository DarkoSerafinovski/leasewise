/** Značenje koeficijenta običnim rečima, za par instrumenata `a` i `b`. */
export function getCorrelationMeaning(value: number, a: string, b: string) {
  if (value > 0.8) {
    return {
      title: "Kreću se gotovo isto",
      text: `Kada ${a} raste ili pada, ${b} ga skoro uvek prati. Oba zajedno malo smanjuju rizik.`,
    };
  }
  if (value > 0.4) {
    return {
      title: "Uglavnom idu zajedno",
      text: `${a} i ${b} se najčešće kreću u istom smeru, ali umeju i da se raziđu.`,
    };
  }
  if (value >= -0.4) {
    return {
      title: "Slabo su povezani",
      text: `Kretanje instrumenta ${a} malo govori o tome šta će biti sa ${b}. Zajedno dobro raspoređuju rizik.`,
    };
  }
  if (value >= -0.8) {
    return {
      title: "Često idu suprotno",
      text: `Kada ${a} raste, ${b} češće pada, i obrnuto. Jedan ublažava pad drugog.`,
    };
  }
  return {
    title: "Kreću se gotovo suprotno",
    text: `Kada ${a} raste, ${b} skoro uvek pada, i obrnuto. Dobitak jednog pokriva pad drugog.`,
  };
}
