"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Contract, ContractStatus, HubBooking, seedBookings, seedContracts } from "@/lib/data";

type NewContract = Omit<Contract, "id" | "updatedAt">;

type ChaiseContextValue = {
  contracts: Contract[];
  bookings: HubBooking[];
  addContract: (contract: NewContract) => string;
  updateContractStatus: (id: string, status: ContractStatus) => void;
  addBooking: (booking: HubBooking) => void;
};

const ChaiseContext = createContext<ChaiseContextValue | null>(null);

export function ChaiseProvider({ children }: { children: React.ReactNode }) {
  const [contracts, setContracts] = useState(seedContracts);
  const [bookings, setBookings] = useState(seedBookings);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const savedContracts = window.localStorage.getItem("chaise-contracts");
        const savedBookings = window.localStorage.getItem("chaise-bookings");
        if (savedContracts) setContracts(JSON.parse(savedContracts));
        if (savedBookings) setBookings(JSON.parse(savedBookings));
      } catch {
        // Keep the seed data when local storage is unavailable or malformed.
      } finally {
        setHydrated(true);
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem("chaise-contracts", JSON.stringify(contracts));
    window.localStorage.setItem("chaise-bookings", JSON.stringify(bookings));
  }, [bookings, contracts, hydrated]);

  const value = useMemo<ChaiseContextValue>(() => ({
    contracts,
    bookings,
    addContract(contract) {
      const id = `CTR-${Date.now().toString().slice(-4)}`;
      setContracts((current) => [{ ...contract, id, updatedAt: new Date().toISOString().slice(0, 10) }, ...current]);
      return id;
    },
    updateContractStatus(id, status) {
      setContracts((current) => current.map((contract) => (
        contract.id === id
          ? { ...contract, status, updatedAt: new Date().toISOString().slice(0, 10) }
          : contract
      )));
    },
    addBooking(booking) {
      setBookings((current) => [booking, ...current]);
    },
  }), [bookings, contracts]);

  return <ChaiseContext.Provider value={value}>{children}</ChaiseContext.Provider>;
}

export function useChaise() {
  const context = useContext(ChaiseContext);
  if (!context) throw new Error("useChaise must be used within ChaiseProvider");
  return context;
}
