import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format, isThisWeek, isThisMonth, parseISO, isPast, isToday } from "date-fns";
import { Plus, Check, Calendar, User, Filter, BarChart3, ListTodo, Loader2, Flag, CalendarDays, Repeat } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { TaskWithAssignee, FamilyMember, Priority, RecurrencePattern } from "@shared/schema";
import { TaskDialog } from "@/components/task-dialog";
import { FilterSheet } from "@/components/filter-sheet";
import { StatsView } from "@/components/stats-view";
import { CalendarView } from "@/components/calendar-view";

type ViewMode = "tasks" | "stats" | "calendar";
type StatusFilter = "all" | "active" | "completed";
type DateFilter = "all" | "today" | "week" | "month" | "overdue";

const getPriorityColor = (priority: Priority | null) => {
  switch (priority) {
    case "high": return "text-red-600 dark:text-red-400";
    case "medium": return "text-yellow-600 dark:text-yellow-400";
    case "low": return "text-green-600 dark:text-green-400";
    default: return "text-muted-foreground";
  }
};

const getRecurrenceLabel = (recurrence: RecurrencePattern | null) => {
  switch (recurrence) {
    case "daily": return "Daily";
    case "weekly": return "Weekly";
    case "biweekly": return "Bi-weekly";
    case "monthly": return "Monthly";
    default: return null;
  }
};

export default function Home() {
  const [viewMode, setViewMode] = useState<ViewMode>("tasks");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [assigneeFilter, setAssigneeFilter] = useState<string | null>(null);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskWithAssignee | null>(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const { data: tasks = [], isLoading: tasksLoading } = useQuery<TaskWithAssignee[]>({
    queryKey: ["/api/tasks"],
  });

  const { data: members = [], isLoading: membersLoading } = useQuery<FamilyMember[]>({
    queryKey: ["/api/family-members"],
  });

  const toggleTaskMutation = useMutation({
    mutationFn: async ({ id, completed }: { id: string; completed: boolean }) => {
      await apiRequest("PATCH", `/api/tasks/${id}`, { completed, completedAt: completed ? new Date().toISOString() : null });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
    },
  });

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      // Status filter
      if (statusFilter === "active" && task.completed) return false;
      if (statusFilter === "completed" && !task.completed) return false;

      // Assignee filter
      if (assigneeFilter && task.assigneeId !== assigneeFilter) return false;

      // Date filter
      if (dateFilter !== "all" && task.dueDate) {
        const dueDate = parseISO(task.dueDate);
        if (dateFilter === "today" && !isToday(dueDate)) return false;
        if (dateFilter === "week" && !isThisWeek(dueDate, { weekStartsOn: 1 })) return false;
        if (dateFilter === "month" && !isThisMonth(dueDate)) return false;
        if (dateFilter === "overdue" && (!isPast(dueDate) || isToday(dueDate))) return false;
      } else if (dateFilter === "overdue") {
        return false; // No due date = not overdue
      }

      return true;
    });
  }, [tasks, statusFilter, assigneeFilter, dateFilter]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (statusFilter !== "all") count++;
    if (dateFilter !== "all") count++;
    if (assigneeFilter) count++;
    return count;
  }, [statusFilter, dateFilter, assigneeFilter]);

  const handleEditTask = (task: TaskWithAssignee) => {
    setEditingTask(task);
    setIsTaskDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsTaskDialogOpen(false);
    setEditingTask(null);
  };

  const clearFilters = () => {
    setStatusFilter("all");
    setDateFilter("all");
    setAssigneeFilter(null);
  };

  const getDueDateColor = (dueDate: string | null, completed: boolean) => {
    if (!dueDate || completed) return "text-muted-foreground";
    const date = parseISO(dueDate);
    if (isPast(date) && !isToday(date)) return "text-destructive";
    if (isToday(date)) return "text-orange-600 dark:text-orange-400";
    return "text-muted-foreground";
  };

  const isLoading = tasksLoading || membersLoading;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="flex items-center justify-between gap-4 px-4 h-14">
          <h1 className="text-lg font-semibold" data-testid="text-app-title">Our Tasks</h1>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsFilterOpen(true)}
              className="relative"
              data-testid="button-open-filters"
            >
              <Filter className="h-5 w-5" />
              {activeFilterCount > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </Button>
          </div>
        </div>

        {/* Status Tabs */}
        <div className="px-4 pb-3">
          <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
            <TabsList className="w-full">
              <TabsTrigger value="all" className="flex-1" data-testid="tab-all">All</TabsTrigger>
              <TabsTrigger value="active" className="flex-1" data-testid="tab-active">Active</TabsTrigger>
              <TabsTrigger value="completed" className="flex-1" data-testid="tab-completed">Done</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">
        {viewMode === "tasks" ? (
          <ScrollArea className="h-[calc(100vh-180px)]">
            <div className="p-4 space-y-3">
              {/* Active Filters Display */}
              {activeFilterCount > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  {assigneeFilter && (
                    <Badge variant="secondary" className="gap-1">
                      <User className="h-3 w-3" />
                      {members.find((m) => m.id === assigneeFilter)?.name}
                    </Badge>
                  )}
                  {dateFilter !== "all" && (
                    <Badge variant="secondary" className="gap-1">
                      <Calendar className="h-3 w-3" />
                      {dateFilter === "today" ? "Today" : dateFilter === "week" ? "This Week" : dateFilter === "month" ? "This Month" : "Overdue"}
                    </Badge>
                  )}
                  <Button variant="ghost" size="sm" onClick={clearFilters} data-testid="button-clear-filters">
                    Clear
                  </Button>
                </div>
              )}

              {/* Loading State */}
              {isLoading && (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Card key={i}>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <Skeleton className="h-5 w-5 rounded" />
                          <div className="flex-1 space-y-2">
                            <Skeleton className="h-5 w-3/4" />
                            <Skeleton className="h-4 w-1/2" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {/* Empty State */}
              {!isLoading && filteredTasks.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                    <ListTodo className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <p className="text-muted-foreground mb-4" data-testid="text-empty-state">
                    {activeFilterCount > 0 ? "No tasks match your filters" : "No tasks yet"}
                  </p>
                  {activeFilterCount > 0 ? (
                    <Button variant="outline" onClick={clearFilters} data-testid="button-clear-filters-empty">
                      Clear Filters
                    </Button>
                  ) : (
                    <Button onClick={() => setIsTaskDialogOpen(true)} data-testid="button-add-first-task">
                      <Plus className="h-4 w-4 mr-2" />
                      Add your first task
                    </Button>
                  )}
                </div>
              )}

              {/* Task List */}
              {!isLoading && filteredTasks.map((task) => (
                <Card
                  key={task.id}
                  className={`transition-opacity ${task.completed ? "opacity-60" : ""}`}
                  data-testid={`card-task-${task.id}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="pt-0.5">
                        <Checkbox
                          checked={task.completed}
                          disabled={toggleTaskMutation.isPending}
                          onCheckedChange={(checked) => {
                            toggleTaskMutation.mutate({ id: task.id, completed: checked as boolean });
                          }}
                          data-testid={`checkbox-task-${task.id}`}
                        />
                      </div>
                      <button
                        className="flex-1 text-left min-w-0"
                        onClick={() => handleEditTask(task)}
                        data-testid={`button-edit-task-${task.id}`}
                      >
                        <p className={`font-medium leading-tight ${task.completed ? "line-through text-muted-foreground" : ""}`}>
                          {task.title}
                        </p>
                        {task.description && (
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                            {task.description}
                          </p>
                        )}
                        <div className="flex items-center gap-3 mt-2 flex-wrap">
                          {task.priority && task.priority !== "medium" && (
                            <span className={`text-xs flex items-center gap-1 ${getPriorityColor(task.priority as Priority)}`}>
                              <Flag className="h-3 w-3" />
                              {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                            </span>
                          )}
                          {task.recurrence && task.recurrence !== "none" && (
                            <span className="text-xs flex items-center gap-1 text-blue-600 dark:text-blue-400">
                              <Repeat className="h-3 w-3" />
                              {getRecurrenceLabel(task.recurrence as RecurrencePattern)}
                            </span>
                          )}
                          {task.dueDate && (
                            <span className={`text-xs flex items-center gap-1 ${getDueDateColor(task.dueDate, task.completed)}`}>
                              <Calendar className="h-3 w-3" />
                              {format(parseISO(task.dueDate), "MMM d")}
                            </span>
                          )}
                          {task.completed && task.completedAt && (
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Check className="h-3 w-3" />
                              Done {format(new Date(task.completedAt), "MMM d")}
                            </span>
                          )}
                        </div>
                      </button>
                      {task.assignee && (
                        <Avatar className="h-8 w-8 shrink-0">
                          <AvatarFallback
                            style={{ backgroundColor: task.assignee.color }}
                            className="text-white text-xs font-medium"
                          >
                            {task.assignee.name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        ) : viewMode === "calendar" ? (
          <CalendarView 
            tasks={tasks} 
            members={members} 
            isLoading={isLoading} 
            onTaskClick={handleEditTask}
          />
        ) : (
          <StatsView tasks={tasks} members={members} isLoading={isLoading} />
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="sticky bottom-0 bg-background border-t safe-area-pb">
        <div className="flex items-center h-16">
          <Button
            variant={viewMode === "tasks" ? "secondary" : "ghost"}
            className="flex-col h-14 gap-1 flex-1 rounded-none"
            onClick={() => setViewMode("tasks")}
            data-testid="nav-tasks"
          >
            <ListTodo className="h-5 w-5" />
            <span className="text-xs">Tasks</span>
          </Button>
          <Button
            variant={viewMode === "calendar" ? "secondary" : "ghost"}
            className="flex-col h-14 gap-1 flex-1 rounded-none"
            onClick={() => setViewMode("calendar")}
            data-testid="nav-calendar"
          >
            <CalendarDays className="h-5 w-5" />
            <span className="text-xs">Calendar</span>
          </Button>
          <div className="relative flex-1 flex items-center justify-center">
            <Button
              size="icon"
              className="h-14 w-14 rounded-full shadow-lg -mt-6"
              onClick={() => setIsTaskDialogOpen(true)}
              data-testid="button-add-task"
            >
              <Plus className="h-6 w-6" />
            </Button>
          </div>
          <Button
            variant={viewMode === "stats" ? "secondary" : "ghost"}
            className="flex-col h-14 gap-1 flex-1 rounded-none"
            onClick={() => setViewMode("stats")}
            data-testid="nav-stats"
          >
            <BarChart3 className="h-5 w-5" />
            <span className="text-xs">Stats</span>
          </Button>
        </div>
      </nav>

      {/* Task Dialog */}
      <TaskDialog
        open={isTaskDialogOpen}
        onClose={handleCloseDialog}
        task={editingTask}
        members={members}
      />

      {/* Filter Sheet */}
      <FilterSheet
        open={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        members={members}
        statusFilter={statusFilter}
        dateFilter={dateFilter}
        assigneeFilter={assigneeFilter}
        onStatusChange={setStatusFilter}
        onDateChange={setDateFilter}
        onAssigneeChange={setAssigneeFilter}
        onClear={clearFilters}
      />
    </div>
  );
}
