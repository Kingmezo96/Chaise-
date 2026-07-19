export type ContractStatus = "Draft" | "Pending signature" | "Active" | "Completed";

export type Milestone = {
  id: string;
  title: string;
  dueDate: string;
  amount: number;
  status: "Upcoming" | "In review" | "Paid";
};

export type Contract = {
  id: string;
  title: string;
  client: string;
  description: string;
  startDate: string;
  endDate: string;
  value: number;
  status: ContractStatus;
  updatedAt: string;
  milestones: Milestone[];
};

export type HubBooking = {
  id: string;
  contractId: string;
  contractTitle: string;
  hubName: string;
  date: string;
  startTime: string;
  endTime: string;
  serviceFee: number;
  passCode: string;
};

export const seedContracts: Contract[] = [
  {
    id: "CTR-2408",
    title: "NovaPay brand identity rollout",
    client: "NovaPay Africa",
    description: "Complete the brand system, launch templates, and final handover for NovaPay's new product suite.",
    startDate: "2026-07-20",
    endDate: "2026-08-14",
    value: 450000,
    status: "Active",
    updatedAt: "2026-07-18",
    milestones: [
      { id: "MS-1", title: "Client review and final revisions", dueDate: "2026-07-30", amount: 225000, status: "In review" },
      { id: "MS-2", title: "Final files and brand handover", dueDate: "2026-08-14", amount: 225000, status: "Upcoming" },
    ],
  },
  {
    id: "CTR-2391",
    title: "Kora Foods ecommerce redesign",
    client: "Kora Foods Ltd.",
    description: "Research, UX design, and a responsive storefront design system for the Kora Foods retail team.",
    startDate: "2026-06-24",
    endDate: "2026-08-28",
    value: 780000,
    status: "Pending signature",
    updatedAt: "2026-07-16",
    milestones: [
      { id: "MS-3", title: "Research and information architecture", dueDate: "2026-07-31", amount: 260000, status: "Upcoming" },
      { id: "MS-4", title: "Storefront design and prototype", dueDate: "2026-08-18", amount: 390000, status: "Upcoming" },
      { id: "MS-5", title: "Design system handover", dueDate: "2026-08-28", amount: 130000, status: "Upcoming" },
    ],
  },
  {
    id: "CTR-2356",
    title: "Luma Health patient portal",
    client: "Luma Health",
    description: "Product design support for the patient onboarding and appointment management experience.",
    startDate: "2026-05-02",
    endDate: "2026-06-30",
    value: 620000,
    status: "Completed",
    updatedAt: "2026-06-30",
    milestones: [
      { id: "MS-6", title: "Patient journey prototype", dueDate: "2026-05-30", amount: 310000, status: "Paid" },
      { id: "MS-7", title: "Final design handover", dueDate: "2026-06-30", amount: 310000, status: "Paid" },
    ],
  },
];

export const seedBookings: HubBooking[] = [
  {
    id: "BKG-4821",
    contractId: "CTR-2408",
    contractTitle: "NovaPay brand identity rollout",
    hubName: "Cafe One · Abuja",
    date: "2026-07-24",
    startTime: "09:00",
    endTime: "17:00",
    serviceFee: 22500,
    passCode: "CH-HUB-NOVA24",
  },
];

export const hubGroups = [
  {
    label: "Cafe One by Sterling",
    options: [
      "Cafe One · Abuja — Sterling Bank Plaza, CBD, Abuja",
      "Cafe One · Adeola Odeku — 300 Adeola Odeku Street, Victoria Island, Lagos",
      "Cafe One · Ikeja — Ikeja Town Square, Obafemi Awolowo Way, Lagos",
      "Cafe One · Lekki — 21 Admiralty Way, Lekki Phase 1, Lagos",
      "Cafe One · Yaba — E-Centre, Commercial Avenue, Yaba, Lagos",
      "Cafe One · Port Harcourt — Deborah Lawson House, GRA Phase 3",
      "Cafe One · Enugu — 22 Okpara Avenue, CCB Building",
      "Cafe One · Uyo — 162 Oron Road, Uyo, Akwa Ibom",
    ],
  },
  {
    label: "Partner workspaces",
    options: [
      "Ventures Park · Abuja — 5 Kwaji Close, Maitama",
      "Workstation · Victoria Island — 7 Ibiyinka Olorunbe, Lagos",
      "HUB10 · Port Harcourt — Chief Ehule Lane, Ada George Road",
      "Startup Kano · Kano — Maiduguri Road, Kano",
    ],
  },
];
