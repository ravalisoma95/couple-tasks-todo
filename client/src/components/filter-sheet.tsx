import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { FamilyMember } from "@shared/schema";

type StatusFilter = "all" | "active" | "completed";
type DateFilter = "all" | "today" | "week" | "month" | "overdue";

interface FilterSheetProps {
  open: boolean;
  onClose: () => void;
  members: FamilyMember[];
  statusFilter: StatusFilter;
  dateFilter: DateFilter;
  assigneeFilter: string | null;
  onStatusChange: (value: StatusFilter) => void;
  onDateChange: (value: DateFilter) => void;
  onAssigneeChange: (value: string | null) => void;
  onClear: () => void;
}

export function FilterSheet({
  open,
  onClose,
  members,
  statusFilter,
  dateFilter,
  assigneeFilter,
  onStatusChange,
  onDateChange,
  onAssigneeChange,
  onClear,
}: FilterSheetProps) {
  return (
    <Sheet open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader>
          <div className="flex items-center justify-between">
            <SheetTitle>Filters</SheetTitle>
            <Button variant="ghost" size="sm" onClick={onClear} data-testid="button-clear-all-filters">
              Clear all
            </Button>
          </div>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Assignee Filter */}
          <div>
            <h3 className="text-sm font-medium mb-3">Assigned to</h3>
            <div className="space-y-2">
              <button
                onClick={() => onAssigneeChange(null)}
                className={`w-full flex items-center gap-3 p-3 rounded-md transition-colors hover-elevate ${
                  assigneeFilter === null ? "bg-accent" : ""
                }`}
                data-testid="filter-assignee-all"
              >
                <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                  <span className="text-sm text-muted-foreground">All</span>
                </div>
                <span>Everyone</span>
              </button>
              {members.map((member) => (
                <button
                  key={member.id}
                  onClick={() => onAssigneeChange(member.id)}
                  className={`w-full flex items-center gap-3 p-3 rounded-md transition-colors hover-elevate ${
                    assigneeFilter === member.id ? "bg-accent" : ""
                  }`}
                  data-testid={`filter-assignee-${member.id}`}
                >
                  <Avatar className="h-8 w-8">
                    <AvatarFallback
                      style={{ backgroundColor: member.color }}
                      className="text-white text-sm font-medium"
                    >
                      {member.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span>{member.name}</span>
                </button>
              ))}
            </div>
          </div>

          <Separator />

          {/* Due Date Filter */}
          <div>
            <h3 className="text-sm font-medium mb-3">Due date</h3>
            <RadioGroup value={dateFilter} onValueChange={(v) => onDateChange(v as DateFilter)}>
              <div className="space-y-2">
                <div className="flex items-center space-x-3">
                  <RadioGroupItem value="all" id="date-all" data-testid="filter-date-all" />
                  <Label htmlFor="date-all">All dates</Label>
                </div>
                <div className="flex items-center space-x-3">
                  <RadioGroupItem value="today" id="date-today" data-testid="filter-date-today" />
                  <Label htmlFor="date-today">Today</Label>
                </div>
                <div className="flex items-center space-x-3">
                  <RadioGroupItem value="week" id="date-week" data-testid="filter-date-week" />
                  <Label htmlFor="date-week">This week</Label>
                </div>
                <div className="flex items-center space-x-3">
                  <RadioGroupItem value="month" id="date-month" data-testid="filter-date-month" />
                  <Label htmlFor="date-month">This month</Label>
                </div>
                <div className="flex items-center space-x-3">
                  <RadioGroupItem value="overdue" id="date-overdue" data-testid="filter-date-overdue" />
                  <Label htmlFor="date-overdue" className="text-destructive">Overdue</Label>
                </div>
              </div>
            </RadioGroup>
          </div>

          <Separator />

          {/* Status Filter */}
          <div>
            <h3 className="text-sm font-medium mb-3">Status</h3>
            <RadioGroup value={statusFilter} onValueChange={(v) => onStatusChange(v as StatusFilter)}>
              <div className="space-y-2">
                <div className="flex items-center space-x-3">
                  <RadioGroupItem value="all" id="status-all" data-testid="filter-status-all" />
                  <Label htmlFor="status-all">All tasks</Label>
                </div>
                <div className="flex items-center space-x-3">
                  <RadioGroupItem value="active" id="status-active" data-testid="filter-status-active" />
                  <Label htmlFor="status-active">Active only</Label>
                </div>
                <div className="flex items-center space-x-3">
                  <RadioGroupItem value="completed" id="status-completed" data-testid="filter-status-completed" />
                  <Label htmlFor="status-completed">Completed only</Label>
                </div>
              </div>
            </RadioGroup>
          </div>
        </div>

        <div className="mt-8">
          <Button className="w-full" onClick={onClose} data-testid="button-apply-filters">
            Apply Filters
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
