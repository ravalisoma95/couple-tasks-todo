import { useMemo, useState } from "react";
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  parseISO,
  addMonths,
  subMonths,
  isToday
} from "date-fns";
import { ChevronLeft, ChevronRight, Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { TaskWithAssignee, FamilyMember, Priority } from "@shared/schema";
import { cn } from "@/lib/utils";

interface CalendarViewProps {
  tasks: TaskWithAssignee[];
  members: FamilyMember[];
  isLoading: boolean;
  onTaskClick: (task: TaskWithAssignee) => void;
}

const getPriorityColor = (priority: Priority | null) => {
  switch (priority) {
    case "high": return "bg-red-500";
    case "medium": return "bg-yellow-500";
    case "low": return "bg-green-500";
    default: return "bg-muted";
  }
};

const getPriorityTextColor = (priority: Priority | null) => {
  switch (priority) {
    case "high": return "text-red-600 dark:text-red-400";
    case "medium": return "text-yellow-600 dark:text-yellow-400";
    case "low": return "text-green-600 dark:text-green-400";
    default: return "text-muted-foreground";
  }
};

export function CalendarView({ tasks, members, isLoading, onTaskClick }: CalendarViewProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
    
    return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  }, [currentMonth]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, TaskWithAssignee[]>();
    tasks.forEach((task) => {
      if (task.dueDate) {
        const dateKey = task.dueDate;
        if (!map.has(dateKey)) {
          map.set(dateKey, []);
        }
        map.get(dateKey)!.push(task);
      }
    });
    return map;
  }, [tasks]);

  const selectedDateTasks = useMemo(() => {
    if (!selectedDate) return [];
    const dateKey = format(selectedDate, "yyyy-MM-dd");
    return tasksByDate.get(dateKey) || [];
  }, [selectedDate, tasksByDate]);

  const goToPreviousMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const goToNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const goToToday = () => {
    setCurrentMonth(new Date());
    setSelectedDate(new Date());
  };

  if (isLoading) {
    return (
      <div className="p-4 space-y-4">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Calendar Header */}
      <div className="px-4 py-3 border-b bg-card">
        <div className="flex items-center justify-between gap-4 mb-3">
          <Button variant="ghost" size="icon" onClick={goToPreviousMonth} data-testid="button-prev-month">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h2 className="text-lg font-semibold" data-testid="text-current-month">
            {format(currentMonth, "MMMM yyyy")}
          </h2>
          <Button variant="ghost" size="icon" onClick={goToNextMonth} data-testid="button-next-month">
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
        <Button variant="outline" size="sm" className="w-full" onClick={goToToday} data-testid="button-go-today">
          Today
        </Button>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 border-b">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
          <div key={day} className="py-2 text-center text-xs font-medium text-muted-foreground">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 flex-1">
        {calendarDays.map((day, index) => {
          const dateKey = format(day, "yyyy-MM-dd");
          const dayTasks = tasksByDate.get(dateKey) || [];
          const isCurrentMonth = isSameMonth(day, currentMonth);
          const isSelected = selectedDate && isSameDay(day, selectedDate);
          const isDayToday = isToday(day);

          return (
            <button
              key={index}
              onClick={() => setSelectedDate(day)}
              className={cn(
                "relative p-1 min-h-[60px] border-b border-r text-left transition-colors",
                !isCurrentMonth && "opacity-40",
                isSelected && "bg-accent",
                "hover-elevate"
              )}
              data-testid={`calendar-day-${dateKey}`}
            >
              <span
                className={cn(
                  "inline-flex items-center justify-center h-6 w-6 rounded-full text-sm",
                  isDayToday && "bg-primary text-primary-foreground font-bold"
                )}
              >
                {format(day, "d")}
              </span>
              {dayTasks.length > 0 && (
                <div className="mt-0.5 space-y-0.5">
                  {dayTasks.slice(0, 2).map((task) => (
                    <div
                      key={task.id}
                      className={cn(
                        "h-1.5 w-full rounded-full",
                        task.completed ? "bg-muted" : getPriorityColor(task.priority as Priority)
                      )}
                    />
                  ))}
                  {dayTasks.length > 2 && (
                    <span className="text-[10px] text-muted-foreground">+{dayTasks.length - 2}</span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Date Tasks */}
      {selectedDate && (
        <div className="border-t bg-background">
          <div className="px-4 py-2 border-b bg-muted/50">
            <h3 className="text-sm font-medium">
              {format(selectedDate, "EEEE, MMMM d")}
              {selectedDateTasks.length > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {selectedDateTasks.length}
                </Badge>
              )}
            </h3>
          </div>
          <ScrollArea className="max-h-[200px]">
            <div className="p-3 space-y-2">
              {selectedDateTasks.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No tasks due on this day
                </p>
              ) : (
                selectedDateTasks.map((task) => (
                  <Card
                    key={task.id}
                    className={cn("cursor-pointer", task.completed && "opacity-60")}
                    onClick={() => onTaskClick(task)}
                    data-testid={`calendar-task-${task.id}`}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 min-w-0">
                          <p className={cn(
                            "text-sm font-medium truncate",
                            task.completed && "line-through text-muted-foreground"
                          )}>
                            {task.title}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            {task.priority && (
                              <span className={cn("text-xs flex items-center gap-1", getPriorityTextColor(task.priority as Priority))}>
                                <Flag className="h-3 w-3" />
                                {task.priority}
                              </span>
                            )}
                            {task.completed && (
                              <Badge variant="secondary" className="text-xs">Done</Badge>
                            )}
                          </div>
                        </div>
                        {task.assignee && (
                          <Avatar className="h-6 w-6 shrink-0">
                            <AvatarFallback
                              style={{ backgroundColor: task.assignee.color }}
                              className="text-white text-[10px] font-medium"
                            >
                              {task.assignee.name.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </ScrollArea>
        </div>
      )}
    </div>
  );
}
