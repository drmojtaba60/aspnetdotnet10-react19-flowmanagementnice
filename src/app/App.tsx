import { lazy, Suspense, useState } from "react";
import { SignInPage } from "../features/auth";

const ProcessEditorPage = lazy(
  () => import("../features/process-editor/pages/ProcessEditorPage"),
);

/** Application composition root: authentication entry and signed-in workspace. */
export default function App() {
  const [userName, setUserName] = useState<string | null>(() =>
    localStorage.getItem("flow-demo-user"),
  );

  if (!userName) {
    return (
      <SignInPage
        onSignIn={(name) => {
          localStorage.setItem("flow-demo-user", name);
          setUserName(name);
        }}
      />
    );
  }

  return (
    <Suspense
      fallback={
        <div className="grid h-screen place-items-center bg-[#f7f8fa] text-[12px] text-slate-500">
          در حال آماده‌سازی فضای کاری…
        </div>
      }
    >
      <ProcessEditorPage
        onSignOut={() => {
          localStorage.removeItem("flow-demo-user");
          setUserName(null);
        }}
      />
    </Suspense>
  );
}
