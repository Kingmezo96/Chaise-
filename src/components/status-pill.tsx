import { ContractStatus } from "@/lib/data";

export function StatusPill({ status }: { status: ContractStatus }) {
  return <span className={`status-pill status-${status.toLowerCase().replace(" ", "-")}`}>{status}</span>;
}
