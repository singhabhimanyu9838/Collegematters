import { Copy, Eye, MessageCircle, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { APPLICATION_STATUSES, type GuestApplication } from "@/lib/applications";
import { formatDate } from "./ApplicationDialogs";

export const selectClass =
  "h-9 cursor-pointer rounded-md border border-input bg-card px-2 text-sm focus:outline-hidden focus:ring-1 focus:ring-ring";

export interface RowActions {
  onView: (application: GuestApplication) => void;
  onContact: (application: GuestApplication) => void;
  onCopy: (application: GuestApplication) => void;
  onDelete: (application: GuestApplication) => void;
  onStatusChange: (application: GuestApplication, status: string) => void;
}

export function ApplicationsTable({
  applications,
  actions,
}: {
  applications: GuestApplication[];
  actions: RowActions;
}) {
  return (
    <div className="overflow-x-auto border border-border bg-card">
      <Table className="min-w-[1040px]">
        <TableHeader>
          <TableRow>
            <TableHead>Guest</TableHead>
            <TableHead>WhatsApp number</TableHead>
            <TableHead>Profession</TableHead>
            <TableHead>Source</TableHead>
            <TableHead>Submitted</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {applications.map((application) => (
            <TableRow key={application.id}>
              <TableCell className="max-w-[200px] truncate font-medium">
                {application.full_name}
                <div
                  className="truncate text-xs font-normal text-muted-foreground"
                  title={application.email ?? undefined}
                >
                  {application.email ?? "No email recorded"}
                </div>
              </TableCell>
              <TableCell className="whitespace-nowrap tabular-nums">
                {application.whatsapp_number}
              </TableCell>
              <TableCell className="max-w-[220px] truncate text-muted-foreground">
                {application.profession ?? "-"}
              </TableCell>
              <TableCell>{application.source ?? "direct"}</TableCell>
              <TableCell className="whitespace-nowrap text-muted-foreground">
                {formatDate(application.created_at)}
              </TableCell>
              <TableCell>
                <select
                  aria-label={`Status for ${application.full_name}`}
                  value={application.application_status}
                  onChange={(event) => actions.onStatusChange(application, event.target.value)}
                  className={selectClass}
                >
                  {APPLICATION_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </TableCell>
              <TableCell>
                <div className="flex items-center justify-end gap-1">
                  <Button size="sm" onClick={() => actions.onContact(application)}>
                    <MessageCircle aria-hidden="true" />
                    Contact on WhatsApp
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`View details for ${application.full_name}`}
                    onClick={() => actions.onView(application)}
                  >
                    <Eye aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Copy WhatsApp number for ${application.full_name}`}
                    onClick={() => actions.onCopy(application)}
                  >
                    <Copy aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete application from ${application.full_name}`}
                    onClick={() => actions.onDelete(application)}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
