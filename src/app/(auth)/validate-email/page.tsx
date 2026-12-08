import { Suspense } from "react";
import { ValidateEmail } from "./ValidateEmail";

export default function ValidateEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 flex-col justify-center">
          <div className="h-6 w-48 animate-pulse rounded bg-ivory-deep" />
        </div>
      }
    >
      <ValidateEmail />
    </Suspense>
  );
}