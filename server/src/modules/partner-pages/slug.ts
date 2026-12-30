const LETTERS: Record<string, string> = { đ: 'dj', Đ: 'dj' };

/** Naziv za adresu: „Auto kuća Đorđević“ postaje `auto-kuca-djordjevic`. */
export function toSlug(name: string): string {
  const slug = name
    .replace(/[đĐ]/g, (letter) => LETTERS[letter])
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70)
    .replace(/-+$/, '');
  return slug || 'strana';
}
