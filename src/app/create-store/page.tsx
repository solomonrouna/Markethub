import { TopBar } from "@/components/TopBar";
import { CreateStoreGate } from "./CreateStoreGate";

export default function CreateStorePage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-4xl px-5 py-8">
      <TopBar active="sell" />
      <div className="mx-auto mt-10 max-w-md">
        <CreateStoreGate />
      </div>
    </main>
  );
}