import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { toast } from "sonner";

import { DeleteDialog, DetailsDialog, WhatsAppDialog } from "@/components/admin/ApplicationDialogs";
import { ApplicationsTable, selectClass } from "@/components/admin/ApplicationsTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import {
  APPLICATION_STATUSES,
  applicationsToCsv,
  filterApplications,
  type ApplicationFilters,
  type GuestApplication,
} from "@/lib/applications";
import { deliverFile } from "@/lib/download";

const FILTER_KEYS = ["q", "status", "source", "from", "to"] as const;
type FilterKey = (typeof FILTER_KEYS)[number];

export const Route = createFileRoute("/_authenticated/admin/")({
  validateSearch: (search: Record<string, unknown>): ApplicationFilters => {
    const filters: ApplicationFilters = {};
    for (const key of FILTER_KEYS) {
      const value = search[key];
      if (typeof value === "string" && value.length > 0) filters[key] = value.slice(0, 100);
    }
    return filters;
  },
  component: ApplicationsPage,
});

const PAGE = 1000;

async function fetchApplications(): Promise<GuestApplication[]> {
  const rows: GuestApplication[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("guest_applications")
      .select("*")
      .order("created_at", { ascending: false })
      .range(from, from + PAGE - 1);
    if (error) throw new Error(error.message);
    rows.push(...data);
    if (data.length < PAGE) return rows;
  }
}

const APPLICATIONS_KEY = ["admin", "applications"];
const STAT_STATUSES = ["New", "Contacted", "Interested", "Confirmed"];

type Open = { kind: "view" | "contact" | "delete"; application: GuestApplication } | null;

async function copyNumber(application: GuestApplication) {
  try {
    await navigator.clipboard.writeText(application.whatsapp_number);
    toast.success("WhatsApp number copied");
  } catch {
    toast.error("Couldn't copy the number");
  }
}

function ApplicationsPage() {
  const filters = Route.useSearch();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState<Open>(null);

  const {
    data: applications = [],
    isPending,
    isError,
  } = useQuery({
    queryKey: APPLICATIONS_KEY,
    queryFn: fetchApplications,
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase
        .from("guest_applications")
        .update({ application_status: status })
        .eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => toast.success("Status updated"),
    onError: () => toast.error("Couldn't update the status"),
    onSettled: () => queryClient.invalidateQueries({ queryKey: APPLICATIONS_KEY }),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("guest_applications").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => toast.success("Application deleted"),
    onError: () => toast.error("Couldn't delete the application"),
    onSettled: () => queryClient.invalidateQueries({ queryKey: APPLICATIONS_KEY }),
  });

  function setFilter(key: FilterKey, value: string) {
    void navigate({
      to: ".",
      replace: true,
      search: (prev) => {
        const next: ApplicationFilters = { ...prev };
        if (value) next[key] = value;
        else delete next[key];
        return next;
      },
    });
  }

  const visible = filterApplications(applications, filters);
  const sources = [...new Set(applications.map((a) => a.source ?? "direct"))].toSorted();
  const hasFilters = FILTER_KEYS.some((key) => filters[key] !== undefined);
  const stats = [
    { label: "Total applications", value: applications.length },
    ...STAT_STATUSES.map((status) => ({
      label: status === "New" ? "New applications" : `${status} guests`,
      value: applications.filter((a) => a.application_status === status).length,
    })),
  ];

  async function exportCsv() {
    const blob = new Blob([`\uFEFF${applicationsToCsv(visible)}`], {
      type: "text/csv;charset=utf-8",
    });
    const day = new Date().toISOString().slice(0, 10);
    await deliverFile(blob, `college-matters-applications-${day}.csv`);
  }

  return (
    <div className="space-y-8">
      <h1 className="font-display text-4xl">Guest applications</h1>

      <dl className="grid grid-cols-2 gap-px border border-border bg-border md:grid-cols-5">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-card p-5">
            <dt className="text-xs text-muted-foreground">{stat.label}</dt>
            <dd className="mt-2 font-display text-4xl tabular-nums">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-[220px] flex-1 space-y-1.5">
          <Label htmlFor="filter-q">Search</Label>
          <Input
            id="filter-q"
            type="search"
            placeholder="Name, number or profession"
            value={filters.q ?? ""}
            onChange={(event) => setFilter("q", event.target.value)}
            className="bg-card"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="filter-status">Status</Label>
          <select
            id="filter-status"
            value={filters.status ?? ""}
            onChange={(event) => setFilter("status", event.target.value)}
            className={`${selectClass} block`}
          >
            <option value="">All statuses</option>
            {APPLICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="filter-source">Source</Label>
          <select
            id="filter-source"
            value={filters.source ?? ""}
            onChange={(event) => setFilter("source", event.target.value)}
            className={`${selectClass} block`}
          >
            <option value="">All sources</option>
            {sources.map((source) => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="filter-from">From</Label>
          <Input
            id="filter-from"
            type="date"
            value={filters.from ?? ""}
            onChange={(event) => setFilter("from", event.target.value)}
            className="bg-card"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="filter-to">To</Label>
          <Input
            id="filter-to"
            type="date"
            value={filters.to ?? ""}
            onChange={(event) => setFilter("to", event.target.value)}
            className="bg-card"
          />
        </div>
        {hasFilters && (
          <Button
            variant="ghost"
            onClick={() => void navigate({ to: ".", search: {}, replace: true })}
          >
            Clear filters
          </Button>
        )}
        <Button variant="outline" onClick={exportCsv} disabled={visible.length === 0}>
          <Download aria-hidden="true" />
          Export CSV
        </Button>
      </div>

      {isPending ? (
        <p className="py-16 text-center text-muted-foreground">Loading applications</p>
      ) : isError ? (
        <p role="alert" className="py-16 text-center text-destructive">
          Couldn&rsquo;t load applications. Refresh the page to try again.
        </p>
      ) : visible.length === 0 ? (
        <p className="border border-border bg-card py-16 text-center text-muted-foreground">
          {applications.length === 0
            ? "No applications yet. They appear here as soon as someone applies."
            : "No applications match these filters."}
        </p>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            Showing {visible.length} of {applications.length}
          </p>
          <ApplicationsTable
            applications={visible}
            actions={{
              onView: (application) => setOpen({ kind: "view", application }),
              onContact: (application) => setOpen({ kind: "contact", application }),
              onDelete: (application) => setOpen({ kind: "delete", application }),
              onCopy: (application) => void copyNumber(application),
              onStatusChange: (application, status) =>
                updateStatus.mutate({ id: application.id, status }),
            }}
          />
        </>
      )}

      {open?.kind === "view" && (
        <DetailsDialog
          application={open.application}
          onClose={() => setOpen(null)}
          onContact={() => setOpen({ kind: "contact", application: open.application })}
        />
      )}
      {open?.kind === "contact" && (
        <WhatsAppDialog application={open.application} onClose={() => setOpen(null)} />
      )}
      {open?.kind === "delete" && (
        <DeleteDialog
          application={open.application}
          onClose={() => setOpen(null)}
          onConfirm={() => {
            remove.mutate(open.application.id);
            setOpen(null);
          }}
        />
      )}
    </div>
  );
}
