"use client";

import { CheckIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { type FormEvent, useId, useState } from "react";

import { sendJson } from "@/components/api";
import { FormAlert } from "@/components/form-alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { fieldLimits } from "@/shared/limits";

import { CharacterCount, showsCount } from "./character-count";
import { useItemRefusal } from "./item-refusals";

// "I bought it" (FR-25; docs/02-UX-DESIGN.md, section 2.4; design decision 6
// of the T-12 change): a sheet with an optional buyer note (BR-25), limited by
// BR-32, and Done. With no answer the sheet stays open with the note, so the
// buyer can try again; a refusal closes it and the page says why.

export function PurchaseDialog({
  itemId,
  open,
  onOpenChange,
  onRefused,
}: {
  itemId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRefused: (message: string) => void;
}) {
  const t = useTranslations("item");
  const router = useRouter();
  const handleRefusal = useItemRefusal();
  const id = useId();

  const [note, setNote] = useState("");
  const [alert, setAlert] = useState<string>();
  const [pending, setPending] = useState(false);

  function reset(next: boolean) {
    if (!next) {
      setNote("");
      setAlert(undefined);
    }
    onOpenChange(next);
  }

  async function done(event: FormEvent) {
    event.preventDefault();
    setAlert(undefined);
    setPending(true);
    const buyerNote = note.trim();
    const result = await sendJson(
      `/items/${itemId}/purchase`,
      "POST",
      buyerNote ? { buyerNote } : {},
    );
    setPending(false);
    if (result.ok) {
      reset(false);
      router.refresh();
      return;
    }
    const message = handleRefusal(result, "purchase");
    if ("offline" in result) {
      setAlert(message);
      return;
    }
    reset(false);
    onRefused(message);
  }

  const noteId = `${id}-note`;
  const countId = `${id}-count`;
  const max = fieldLimits.note.max;

  return (
    <Dialog open={open} onOpenChange={reset}>
      <DialogContent variant="sheet" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{t("purchaseTitle")}</DialogTitle>
        </DialogHeader>
        <form onSubmit={done} noValidate className="flex flex-col gap-5">
          {alert && <FormAlert>{alert}</FormAlert>}
          <div className="flex flex-col gap-2">
            <Label htmlFor={noteId}>{t("purchaseNote")}</Label>
            <Textarea
              id={noteId}
              value={note}
              maxLength={max}
              aria-describedby={
                showsCount(note.length, max) ? countId : undefined
              }
              onChange={(event) => setNote(event.target.value)}
            />
            <CharacterCount id={countId} length={note.length} max={max} />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={pending} aria-busy={pending}>
              <CheckIcon aria-hidden />
              {t("done")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
