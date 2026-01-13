"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc-provider";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, CardAction } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Plus, Users, Receipt, Globe, Plane, Sparkles, ArrowRight, Calendar } from "lucide-react";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const router = useRouter();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isJoinDialogOpen, setIsJoinDialogOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupDescription, setNewGroupDescription] = useState("");
  const [newGroupCurrency, setNewGroupCurrency] = useState("USD");
  const [joinGroupId, setJoinGroupId] = useState("");

  const { data: groups, isLoading, refetch } = trpc.groups.list.useQuery();

  const createGroupMutation = trpc.groups.create.useMutation({
    onSuccess: () => {
      setIsCreateDialogOpen(false);
      setNewGroupName("");
      setNewGroupDescription("");
      setNewGroupCurrency("USD");
      refetch();
    },
  });

  const joinGroupMutation = trpc.groups.join.useMutation({
    onSuccess: () => {
      setIsJoinDialogOpen(false);
      setJoinGroupId("");
      refetch();
    },
  });

  const handleCreateGroup = () => {
    if (!newGroupName.trim()) return;
    createGroupMutation.mutate({
      name: newGroupName,
      description: newGroupDescription,
      currency: newGroupCurrency,
    });
  };

  const handleJoinGroup = () => {
    if (!joinGroupId.trim()) return;
    joinGroupMutation.mutate({
      groupId: joinGroupId,
      role: "MEMBER",
    });
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const totalGroups = groups?.length || 0;
  const totalExpenses = groups?.reduce((sum, group) => sum + group._count.expenses, 0) || 0;
  const totalMembers = groups?.reduce((sum, group) => sum + group._count.members, 0) || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-indigo-50/30 dark:from-slate-950 dark:via-slate-900/50 dark:to-indigo-950/30">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-400/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-400/5 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="mb-8 sm:mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-2">
                Your Travel Groups
              </h1>
              <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base">
                Manage shared expenses and track your adventures
              </p>
            </div>
            <div className="flex gap-3">
              <Dialog open={isJoinDialogOpen} onOpenChange={setIsJoinDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <Users className="w-4 h-4" />
                    <span className="hidden sm:inline">Join Group</span>
                    <span className="sm:hidden">Join</span>
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Join a Group
                    </DialogTitle>
                    <DialogDescription>
                      Enter the group ID to join an existing travel group
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <label htmlFor="groupId" className="text-sm font-medium">
                        Group ID
                      </label>
                      <Input
                        id="groupId"
                        placeholder="Enter group ID"
                        value={joinGroupId}
                        onChange={(e) => setJoinGroupId(e.target.value)}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      onClick={handleJoinGroup}
                      disabled={joinGroupMutation.isPending || !joinGroupId.trim()}
                    >
                      {joinGroupMutation.isPending ? "Joining..." : "Join Group"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
                    <Plus className="w-4 h-4" />
                    <span className="hidden sm:inline">Create Group</span>
                    <span className="sm:hidden">New</span>
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-yellow-500" />
                      Create New Group
                    </DialogTitle>
                    <DialogDescription>
                      Start tracking shared expenses with your travel companions
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <label htmlFor="name" className="text-sm font-medium">
                        Group Name *
                      </label>
                      <Input
                        id="name"
                        placeholder="e.g., Europe Trip 2026"
                        value={newGroupName}
                        onChange={(e) => setNewGroupName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="description" className="text-sm font-medium">
                        Description
                      </label>
                      <Input
                        id="description"
                        placeholder="e.g., Summer adventure through France and Italy"
                        value={newGroupDescription}
                        onChange={(e) => setNewGroupDescription(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="currency" className="text-sm font-medium">
                        Currency
                      </label>
                      <select
                        id="currency"
                        value={newGroupCurrency}
                        onChange={(e) => setNewGroupCurrency(e.target.value)}
                        className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                      >
                        <option value="USD">USD ($)</option>
                        <option value="EUR">EUR (€)</option>
                        <option value="GBP">GBP (£)</option>
                        <option value="JPY">JPY (¥)</option>
                        <option value="CAD">CAD (C$)</option>
                        <option value="AUD">AUD (A$)</option>
                        <option value="CHF">CHF (Fr)</option>
                        <option value="CNY">CNY (¥)</option>
                        <option value="INR">INR (₹)</option>
                        <option value="BRL">BRL (R$)</option>
                      </select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      onClick={handleCreateGroup}
                      disabled={createGroupMutation.isPending || !newGroupName.trim()}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                    >
                      {createGroupMutation.isPending ? "Creating..." : "Create Group"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-8 sm:mb-12">
          <Card className="relative overflow-hidden group hover:shadow-lg transition-all duration-300 border-slate-200/60 dark:border-slate-800">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500/10 to-indigo-500/10 rounded-full blur-2xl group-hover:from-blue-500/20 group-hover:to-indigo-500/20 transition-all duration-300" />
            <CardHeader>
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                <Plane className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                Total Groups
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
                {totalGroups}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-500 mt-2">
                Active travel groups
              </p>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden group hover:shadow-lg transition-all duration-300 border-slate-200/60 dark:border-slate-800">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-500/10 to-emerald-500/10 rounded-full blur-2xl group-hover:from-green-500/20 group-hover:to-emerald-500/20 transition-all duration-300" />
            <CardHeader>
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                <Receipt className="w-4 h-4 text-green-600 dark:text-green-400" />
                Total Expenses
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
                {totalExpenses}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-500 mt-2">
                Across all groups
              </p>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden group hover:shadow-lg transition-all duration-300 border-slate-200/60 dark:border-slate-800">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-full blur-2xl group-hover:from-purple-500/20 group-hover:to-pink-500/20 transition-all duration-300" />
            <CardHeader>
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                <Users className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                Total Members
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
                {totalMembers}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-500 mt-2">
                In your groups
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="mb-6">
          <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white mb-4">
            {isLoading ? "Loading..." : totalGroups > 0 ? "Your Groups" : ""}
          </h2>
        </div>

        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="h-48 border-slate-200/60 dark:border-slate-800">
                <div className="animate-pulse">
                  <CardHeader>
                    <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-3/4 mb-2" />
                    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/2" />
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full" />
                      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-2/3" />
                    </div>
                  </CardContent>
                </div>
              </Card>
          ))}
        </div>
        )}

        {!isLoading && (!groups || groups.length === 0) && (
          <Card className="border-slate-200/60 dark:border-slate-800">
            <CardContent className="py-16 text-center">
              <div className="mx-auto w-24 h-24 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-full flex items-center justify-center mb-6">
                <Plane className="w-12 h-12 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
                No groups yet
              </h3>
              <p className="text-slate-600 dark:text-slate-400 mb-6 max-w-md mx-auto">
                Start your journey by creating a new travel group or joining an existing one with your friends.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button
                  onClick={() => setIsCreateDialogOpen(true)}
                  className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                >
                  <Plus className="w-4 h-4" />
                  Create Your First Group
                </Button>
                <Button
                  onClick={() => setIsJoinDialogOpen(true)}
                  variant="outline"
                  className="gap-2"
                >
                  <Users className="w-4 h-4" />
                  Join a Group
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {!isLoading && groups && groups.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {groups.map((group) => {
              const displayMembers = group.members.slice(0, 4);
              const remainingMembers = Math.max(0, group.members.length - 4);

              return (
                <Card
                  key={group.id}
                  className="relative overflow-hidden group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-slate-200/60 dark:border-slate-800 cursor-pointer"
                  onClick={() => router.push(`/group/${group.id}`)}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-slate-50/0 via-blue-50/0 to-indigo-50/0 dark:from-slate-900/0 dark:via-blue-900/0 dark:to-indigo-900/0 group-hover:from-blue-50/30 group-hover:via-indigo-50/30 group-hover:to-purple-50/30 dark:group-hover:from-blue-900/20 dark:group-hover:via-indigo-900/20 dark:group-hover:to-purple-900/20 transition-all duration-300 pointer-events-none" />

                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white truncate pr-8">
                          {group.name}
                        </CardTitle>
                        {group.description && (
                          <CardDescription className="mt-1 line-clamp-2">
                            {group.description}
                          </CardDescription>
                        )}
                      </div>
                      <Badge variant="outline" className="ml-2 flex-shrink-0 text-xs border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300">
                        <Globe className="w-3 h-3 mr-1" />
                        {group.currency}
                      </Badge>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                          <Users className="w-4 h-4" />
                          <span>Members</span>
                        </div>
                        <span className="text-sm font-semibold text-slate-900 dark:text-white">
                          {group._count.members}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        {displayMembers.map((member) => (
                          <Avatar
                            key={member.id}
                            className="w-8 h-8 border-2 border-background dark:border-background ring-1 ring-slate-200 dark:ring-slate-700"
                          >
                            {member.user.image ? (
                              <AvatarImage src={member.user.image} alt={member.user.name || ""} />
                            ) : (
                              <AvatarFallback className="text-xs bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                                {getInitials(member.user.name || "User")}
                              </AvatarFallback>
                            )}
                          </Avatar>
                        ))}
                        {remainingMembers > 0 && (
                          <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-background dark:border-background flex items-center justify-center text-xs font-medium text-slate-600 dark:text-slate-400">
                            +{remainingMembers}
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                          <Receipt className="w-4 h-4" />
                          <span>Expenses</span>
                        </div>
                        <span className="text-sm font-semibold text-slate-900 dark:text-white">
                          {group._count.expenses}
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.min(100, (group._count.expenses / 20) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </CardContent>

                  <CardFooter className="pt-4">
                    <Button
                      variant="ghost"
                      className="w-full group-hover:bg-blue-50/50 group-hover:text-blue-700 dark:group-hover:bg-blue-950/50 dark:group-hover:text-blue-300 transition-colors"
                    >
                      View Details
                      <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
