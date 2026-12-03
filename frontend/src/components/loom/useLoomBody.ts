import { useEffect } from "react";

/** Put the loom theme on <body> so portalled UI (dialogs, sheets, toasts, popovers) joins the world. */
export function useLoomBody() {
  useEffect(() => {
    document.body.classList.add("loom");
    return () => document.body.classList.remove("loom");
  }, []);
}
