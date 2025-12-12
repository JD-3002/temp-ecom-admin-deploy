"use client";

import { useLayoutEffect, useState } from "react";
import { GlobalSearchModal } from "../modal";

export function ModalProvider() {
    const [mount, setMount] = useState<boolean>(false);

    useLayoutEffect(() => {
        setMount(true);
    }, []);

    if (!mount) return null;

    return (
      <>
        <GlobalSearchModal />
      </>
    );
}