"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Day, DayContent, DayPicker } from "react-day-picker";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { BetterTooltip, Tooltip } from "./tooltip";
import { format, isEqual } from "date-fns";


interface Activity {
    date: string;
    count: number;
}

export type CalendarProps = React.ComponentProps<typeof DayPicker> & {
    activityHeatmap: Activity[];
}

const colorMap = [
    "bg-accent",
    "bg-primary/20",
    "bg-primary/40",
    "bg-primary/60",
    "bg-primary",
] as const;

function getColor(count: number) {
    if (count === 0) return colorMap[0];
    if (count >= 1 && count <= 10) return colorMap[1];
    if (count >= 11 && count <= 50) return colorMap[2];
    if (count >= 51 && count <= 100) return colorMap[3];
    return colorMap[4];
}

function HeatmapCalendar({
    className,
    classNames,
    showOutsideDays = true,
    activityHeatmap,
    ...props
}: CalendarProps) {
    const [month, setMonth] = React.useState(new Date());

    const modifiers = React.useMemo(() => {
        const dates = activityHeatmap.reduce((acc, item) => {
            acc[item.date] = item.count;
            return acc;
        }, {} as { [date: string]: number });

        return Object.keys(dates).reduce((acc, date) => {
            acc[date] = new Date(date);
            return acc;
        }, {} as { [date: string]: Date });
    }, [activityHeatmap]);

    const modifiersClassNames = React.useMemo(() => {
        return Object.entries(modifiers).reduce((acc, [date, _]) => {
            const count =
                activityHeatmap.find((item) => item.date === date)?.count || 0;
            const color = getColor(count);
            acc[date] = `rounded-md ${color}`;
            return acc;
        }, {} as { [key: string]: string });
    }, [modifiers, activityHeatmap]);

    const getCountByDay = React.useCallback(
        (date: Date) => {
            const dateString = format(date, "yyyy-MM-dd");
            const activity = activityHeatmap.find(
                (activity) => activity.date === dateString
            );
            return activity?.count?.toString() || "0";
        },
        [activityHeatmap]
    );

    return (
        <DayPicker
            showOutsideDays={showOutsideDays}
            weekStartsOn={1}
            className={cn("p-3", className)}
            classNames={{
                months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
                month: "space-y-4",
                caption: "flex justify-center pt-1 relative items-center",
                caption_label: "text-sm font-medium",
                nav: "space-x-1 flex items-center",
                nav_button: cn(
                    buttonVariants({ variant: "outline" }),
                    "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100"
                ),
                nav_button_previous: "absolute left-1",
                nav_button_next: "absolute right-1",
                table: "w-full border-collapse space-y-1",
                head_row: "flex",
                head_cell:
                    "text-muted-foreground rounded-md w-10 font-normal text-[0.8rem]",
                row: "flex w-full",
                cell: "h-9 w-9 m-0.5 text-center text-sm p-0 relative [&:has([aria-selected].day-range-end)]:rounded-r-md [&:has([aria-selected].day-outside)]:bg-accent/50 [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
                day: cn(
                    "h-9 w-9 p-0 font-normal rounded-md aria-selected:opacity-100 cursor-pointer items-center flex justify-center"
                ),
                day_range_end: "day-range-end",
                day_selected:
                    "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
                day_today: "bg-accent text-accent-foreground",
                day_outside:
                    "day-outside text-muted-foreground aria-selected:bg-accent/50 aria-selected:text-muted-foreground",
                day_disabled: "text-muted-foreground opacity-50",
                day_range_middle:
                    "aria-selected:bg-accent aria-selected:text-accent-foreground",
                day_hidden: "invisible",
                ...classNames,
            }}
            components={{
                IconLeft: ({ className, ...props }) => (
                    <ChevronLeft className={cn("h-4 w-4", className)} {...props} />
                ),
                IconRight: ({ className, ...props }) => (
                    <ChevronRight className={cn("h-4 w-4", className)} {...props} />
                ),
                Day: (props) => {
                    const count = getCountByDay(props.date)
                    const label = count + `${Number(count) !== 1 ? ' messages' : ' message'}`
                    return (
                        <BetterTooltip content={label} sideOffset={5}>
                            <div>
                                <Day {...props} />
                            </div>
                        </BetterTooltip>
                    )
                }
            }}
            month={month}
            onMonthChange={setMonth}
            modifiers={modifiers}
            modifiersClassNames={modifiersClassNames}
            {...props}
        />
    );
}

HeatmapCalendar.displayName = "HeatmapCalendar";

export { HeatmapCalendar };