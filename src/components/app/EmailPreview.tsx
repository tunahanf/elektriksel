import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { EmailBlock, EmailTable } from '@/lib/emailDraft'

export function EmailPreview({ blocks }: { blocks: readonly EmailBlock[] }) {
  return (
    <div className="grid gap-4 px-4 py-5 text-sm leading-relaxed sm:px-6">
      {blocks.map((block, i) =>
        block.kind === 'text' ? <p key={i} className="max-w-prose break-words whitespace-pre-line">{block.text}</p> : <PreviewTable key={i} table={block} />,
      )}
    </div>
  )
}

function PreviewTable({ table: { title, head, rows, total } }: { table: EmailTable }) {
  return (
    <div className="grid max-w-xl min-w-0 gap-2">
      <p className="font-semibold">{title}</p>
      <div className="overflow-hidden rounded-lg border">
        <Table aria-label={title}>
          {head && (
            <TableHeader className="bg-muted/60">
              <TableRow>{head.map((cell) => <TableHead key={cell} className="h-9 px-3">{cell}</TableHead>)}</TableRow>
            </TableHeader>
          )}
          <TableBody>
            {rows.map(([label, value], i) => (
              <TableRow key={i}>
                <TableCell className="w-2/5 px-3 whitespace-normal text-muted-foreground">{label}</TableCell>
                <TableCell className="px-3 font-medium whitespace-normal tabular-nums">{value}</TableCell>
              </TableRow>
            ))}
          </TableBody>
          {total && (
            <TableFooter>
              <TableRow>{total.map((cell) => <TableCell key={cell} className="px-3 font-semibold tabular-nums">{cell}</TableCell>)}</TableRow>
            </TableFooter>
          )}
        </Table>
      </div>
    </div>
  )
}
