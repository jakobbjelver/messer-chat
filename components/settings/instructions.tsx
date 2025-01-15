"use client";
import {
    Alert,
    AlertDescription,
    AlertTitle,
} from "@/components/ui/alert"
import { Info } from "lucide-react";
export const InstructionsSettings = () => {
    
    return (    
        <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>Coming soon</AlertTitle>
            <AlertDescription>
                This feature is under development.
            </AlertDescription>
        </Alert>
    );
};