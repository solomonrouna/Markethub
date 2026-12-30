import { TopBar } from "@/components/TopBar";
import { StoreBar } from "./StoreBar";
import { StatBoxes } from "./StatBoxes";
import { BusinessExtras } from "./BusinessExtras";
import { SetupProgress } from "./SetupProgress";
import { ProductList } from "./ProductList";

export default function BusinessPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-4xl px-5 py-8">
      <TopBar active="sell" />

      <StoreBar />

      <StatBoxes />

      <BusinessExtras />

      <div className="grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:items-start lg:gap-x-4">
        <div className="order-first mt-4 lg:order-last">
          <SetupProgress />
        </div>
        <ProductList />
      </div>
    </main>
  );
}