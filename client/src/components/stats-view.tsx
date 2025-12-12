import { useMemo } from "react";
import { isThisWeek, isThisMonth, parseISO, startOfWeek, startOfMonth, format } from "date-fns";
import { CheckCircle2, Clock, Users, Calendar, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TaskWithAssignee, FamilyMember } from "@shared/schema";

interface StatsViewProps {
  tasks: TaskWithAssignee[];
  members: FamilyMember[];
  isLoading: boolean;
}

export function StatsView({ tasks, members, isLoading }: StatsViewProps) {
  const stats = useMemo(() => {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.completed).length;
    const activeTasks = totalTasks - completedTasks;

    // This week stats
    const thisWeekCompleted = tasks.filter((t) => {
      if (!t.completed || !t.completedAt) return false;
      return isThisWeek(new Date(t.completedAt), { weekStartsOn: 1 });
    }).length;

    const thisWeekDue = tasks.filter((t) => {
      if (!t.dueDate) return false;
      return isThisWeek(parseISO(t.dueDate), { weekStartsOn: 1 });
    }).length;

    // This month stats
    const thisMonthCompleted = tasks.filter((t) => {
      if (!t.completed || !t.completedAt) return false;
      return isThisMonth(new Date(t.completedAt));
    }).length;

    const thisMonthDue = tasks.filter((t) => {
      if (!t.dueDate) return false;
      return isThisMonth(parseISO(t.dueDate));
    }).length;

    // Per member stats
    const memberStats = members.map((member) => {
      const memberTasks = tasks.filter((t) => t.assigneeId === member.id);
      const memberCompleted = memberTasks.filter((t) => t.completed).length;
      const memberActive = memberTasks.length - memberCompleted;
      const memberWeekCompleted = memberTasks.filter((t) => {
        if (!t.completed || !t.completedAt) return false;
        return isThisWeek(new Date(t.completedAt), { weekStartsOn: 1 });
      }).length;
      const memberMonthCompleted = memberTasks.filter((t) => {
        if (!t.completed || !t.completedAt) return false;
        return isThisMonth(new Date(t.completedAt));
      }).length;

      return {
        member,
        total: memberTasks.length,
        completed: memberCompleted,
        active: memberActive,
        weekCompleted: memberWeekCompleted,
        monthCompleted: memberMonthCompleted,
        completionRate: memberTasks.length > 0 ? Math.round((memberCompleted / memberTasks.length) * 100) : 0,
      };
    });

    return {
      totalTasks,
      completedTasks,
      activeTasks,
      completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
      thisWeekCompleted,
      thisWeekDue,
      thisMonthCompleted,
      thisMonthDue,
      memberStats,
    };
  }, [tasks, members]);

  if (isLoading) {
    return (
      <div className="p-4 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <Skeleton className="h-4 w-20 mb-2" />
                <Skeleton className="h-8 w-12" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[calc(100vh-180px)]">
      <div className="p-4 space-y-6">
        {/* Overview Cards */}
        <div className="grid grid-cols-2 gap-3">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <CheckCircle2 className="h-4 w-4" />
                <span className="text-xs">Completed</span>
              </div>
              <p className="text-2xl font-bold" data-testid="stat-completed">{stats.completedTasks}</p>
              <p className="text-xs text-muted-foreground">of {stats.totalTasks} tasks</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <Clock className="h-4 w-4" />
                <span className="text-xs">Active</span>
              </div>
              <p className="text-2xl font-bold" data-testid="stat-active">{stats.activeTasks}</p>
              <p className="text-xs text-muted-foreground">tasks remaining</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <Calendar className="h-4 w-4" />
                <span className="text-xs">This Week</span>
              </div>
              <p className="text-2xl font-bold" data-testid="stat-week-completed">{stats.thisWeekCompleted}</p>
              <p className="text-xs text-muted-foreground">tasks done</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <TrendingUp className="h-4 w-4" />
                <span className="text-xs">This Month</span>
              </div>
              <p className="text-2xl font-bold" data-testid="stat-month-completed">{stats.thisMonthCompleted}</p>
              <p className="text-xs text-muted-foreground">tasks done</p>
            </CardContent>
          </Card>
        </div>

        {/* Overall Progress */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Overall Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Completion Rate</span>
                <span className="font-medium" data-testid="stat-completion-rate">{stats.completionRate}%</span>
              </div>
              <Progress value={stats.completionRate} className="h-2" />
            </div>
          </CardContent>
        </Card>

        {/* Period Comparison */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Completion Comparison</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-sm mb-2">
                <span>This Week</span>
                <span className="text-muted-foreground">
                  {stats.thisWeekCompleted} of {stats.thisWeekDue} due
                </span>
              </div>
              <Progress
                value={stats.thisWeekDue > 0 ? (stats.thisWeekCompleted / stats.thisWeekDue) * 100 : 0}
                className="h-2"
              />
            </div>
            <div>
              <div className="flex items-center justify-between text-sm mb-2">
                <span>This Month</span>
                <span className="text-muted-foreground">
                  {stats.thisMonthCompleted} of {stats.thisMonthDue} due
                </span>
              </div>
              <Progress
                value={stats.thisMonthDue > 0 ? (stats.thisMonthCompleted / stats.thisMonthDue) * 100 : 0}
                className="h-2"
              />
            </div>
          </CardContent>
        </Card>

        {/* Per Member Stats */}
        {stats.memberStats.length > 0 && (
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <CardTitle className="text-base">By Person</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {stats.memberStats.map((memberStat) => (
                <div key={memberStat.member.id} className="space-y-2">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback
                        style={{ backgroundColor: memberStat.member.color }}
                        className="text-white text-sm font-medium"
                      >
                        {memberStat.member.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-medium truncate">{memberStat.member.name}</span>
                        <span className="text-sm text-muted-foreground" data-testid={`stat-member-rate-${memberStat.member.id}`}>
                          {memberStat.completionRate}%
                        </span>
                      </div>
                      <Progress value={memberStat.completionRate} className="h-1.5 mt-1" />
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground ml-11">
                    <span data-testid={`stat-member-completed-${memberStat.member.id}`}>
                      {memberStat.completed} done
                    </span>
                    <span>{memberStat.active} active</span>
                    <span>{memberStat.weekCompleted} this week</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Date Info */}
        <div className="text-center text-xs text-muted-foreground pb-4">
          <p>Week starts {format(startOfWeek(new Date(), { weekStartsOn: 1 }), "MMM d")}</p>
          <p>Month started {format(startOfMonth(new Date()), "MMM d")}</p>
        </div>
      </div>
    </ScrollArea>
  );
}
