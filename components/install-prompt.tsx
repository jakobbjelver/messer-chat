'use client'

import { useEffect, useState } from "react"

import {
    Alert,
    AlertDescription,
    AlertTitle,
} from "@/components/ui/alert"
import { Plus, Share, Smartphone, X } from "lucide-react"
import { Button } from "./ui/button"

export function InstallPrompt() {
    const [isIOS, setIsIOS] = useState(false)
    const [isStandalone, setIsStandalone] = useState(false)

    useEffect(() => {
        setIsIOS(
            /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream
        )

        setIsStandalone(window.matchMedia('(display-mode: standalone)').matches)
    }, [])

    if (isStandalone) {
        return null // Don't show install button if already installed
    }

    return (
        isIOS && <Alert className="absolute z-10 w-11/12 top-4 right-4 px-6">
            <Button size={'icon'} variant={'outline'} className="absolute top-3 right-3" onClick={() => setIsStandalone(true)}>
                <X/>
            </Button>
            <AlertTitle className="text-lg flex flex-row items-center gap-2">
            <Smartphone className="h-4 w-4" />
            Install App
            </AlertTitle>
            <AlertDescription>
                To install this app on your iOS device
            </AlertDescription> 
            <AlertDescription className="flex flex-row items-center gap-2 my-2">
                <Share size={14}/>
                Tap the share button
            </AlertDescription>
            <AlertDescription className="flex flex-row items-center gap-2 my-2">
                <Plus size={14}/>
                {'Then "Add to Home Screen"'}
            </AlertDescription>
        </Alert>
    )
}