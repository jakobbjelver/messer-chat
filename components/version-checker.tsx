// components/VersionChecker.tsx
"use client";
import { useHasNewDeploy } from "next-deploy-notifications";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

export const VersionChecker = () => {
    let { hasNewDeploy, version } = useHasNewDeploy({ interval: 30000 });
    const router = useRouter()

    useEffect(() => {
        if (hasNewDeploy) {
            toast("New version available", {
                description: `Update to version ${version.substring(0, 5)}`,
                dismissible: false,
                duration: 10000,
                closeButton: false,
                action: {
                    label: "Refresh",
                    onClick: () => router.refresh(),
                },
            })
        }

    }, [hasNewDeploy, version])

    return null
};
