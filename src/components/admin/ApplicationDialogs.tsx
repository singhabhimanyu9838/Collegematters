import { useState } from "react";
import { MessageCircle } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  buildWhatsAppLink,
  defaultWhatsAppMessage,
  type GuestApplication,
} from "@/lib/applications";

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

/** Lets the admin review and edit the message, then opens WhatsApp. Nothing is sent automatically. */
export function WhatsAppDialog({
  application,
  onClose,
}: {
  application: GuestApplication;
  onClose: () => void;
}) {
  const [message, setMessage] = useState(() => defaultWhatsAppMessage(application.full_name));

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Contact {application.full_name} on WhatsApp</DialogTitle>
          <DialogDescription>
            Edit the message if you like. WhatsApp opens with it filled in, and you press send
            yourself.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="whatsapp-message">Message to {application.whatsapp_number}</Label>
          <Textarea
            id="whatsapp-message"
            rows={9}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button asChild>
            <a
              href={buildWhatsAppLink(application.whatsapp_number, message)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
            >
              <MessageCircle aria-hidden="true" />
              Open WhatsApp
            </a>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function DetailsDialog({
  application,
  onClose,
  onContact,
}: {
  application: GuestApplication;
  onClose: () => void;
  onContact: () => void;
}) {
  const rows = [
    ["Full name", application.full_name],
    ["Email", application.email ?? "-"],
    ["WhatsApp number", application.whatsapp_number],
    [
      "Country code",
      [application.country_iso, application.country_code].filter(Boolean).join(" ") || "-",
    ],
    ["What they do", application.profession ?? "-"],
    ["Source", application.source ?? "direct"],
    ["Status", application.application_status],
    ["WhatsApp consent", application.whatsapp_consent ? "Given" : "Not given"],
    ["Submitted", formatDate(application.created_at)],
    ["Admin email", application.owner_mail ?? "Not recorded"],
    ["Guest email", application.guest_mail ?? "Not recorded"],
    ["Email retry", application.mail_retry_at ? formatDate(application.mail_retry_at) : "-"],
    [
      "Bot flag",
      application.bot_flagged == null ? "Not recorded" : application.bot_flagged ? "Yes" : "No",
    ],
  ];
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Application details</DialogTitle>
          <DialogDescription>Submitted through the guest application form.</DialogDescription>
        </DialogHeader>
        <dl className="divide-y divide-border border-y border-border">
          {rows.map(([label, value]) => (
            <div key={label} className="grid grid-cols-[9rem_minmax(0,1fr)] gap-4 py-3 text-sm">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="break-words">{value}</dd>
            </div>
          ))}
        </dl>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button onClick={onContact}>
            <MessageCircle aria-hidden="true" />
            Contact on WhatsApp
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function DeleteDialog({
  application,
  onClose,
  onConfirm,
}: {
  application: GuestApplication;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog open onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this application?</AlertDialogTitle>
          <AlertDialogDescription>
            {application.full_name}&rsquo;s application will be removed permanently. This
            can&rsquo;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Delete application
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
