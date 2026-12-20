/**
 * Normalizes text for diacritic-insensitive matching across English and Vietnamese
 * (e.g. "khả dụng" matches "kha dung", "đang chạy" matches "dang chay").
 */
export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
}
