import { useEffect, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface SummaryDialogProps {
  summaryText: string
  triggerText?: string
}

export default function SummaryDialog({ summaryText, triggerText = "Show Summary" }: SummaryDialogProps) {
  const [summaryPoints, setSummaryPoints] = useState<string[]>([])
  const [open, setOpen] = useState<boolean>(false)

  useEffect(() => {
    if (summaryText) {
      const points = summaryText.split("<br>").map(point => point.trim()).filter(p => p)
      setSummaryPoints(points)
      setOpen(true)
    }
  }, [summaryText])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Summary</DialogTitle>
        </DialogHeader>
        <div className="space-y-2 text-sm mt-2">
          {summaryPoints.length > 0 ? (
            summaryPoints.map((point, idx) => (
              <p key={idx} dangerouslySetInnerHTML={{ __html: point }} />
            ))
          ) : (
            <p className="text-muted-foreground">No summary available</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
