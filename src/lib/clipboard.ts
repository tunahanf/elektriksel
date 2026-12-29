export const copyText = (text: string): Promise<void> => navigator.clipboard.writeText(text)

/** Tabloları koruyarak kopyalar; tarayıcı zengin kopyayı desteklemiyorsa düz metne döner. */
export async function copyWithTables(html: string, text: string): Promise<void> {
  if (typeof ClipboardItem === 'undefined' || !navigator.clipboard.write) return copyText(text)
  const item = new ClipboardItem({
    'text/html': new Blob([html], { type: 'text/html' }),
    'text/plain': new Blob([text], { type: 'text/plain' }),
  })
  await navigator.clipboard.write([item])
}
