"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc-provider";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  ArrowLeft,
  Plus,
  Users,
  Receipt,
  DollarSign,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  User,
  TrendingUp,
  TrendingDown,
  Home,
  CreditCard,
  PiggyBank,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";

export default function GroupDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const groupId = params.id as string;

  const { data: group, isLoading, refetch: refetchGroup } = trpc.groups.byId.useQuery({ id: groupId });
  const { data: balances, refetch: refetchBalances } = trpc.settlements.calculateBalances.useQuery({ groupId });
  const { data: settlements, refetch: refetchSettlements } = trpc.settlements.getSimplifiedSettlements.useQuery({ groupId });

  const [selectedTab, setSelectedTab] = useState<"expenses" | "balances" | "settlements">("expenses");
  const [lastUpdatedAt, setLastUpdatedAt] = useState<number>(Date.now());
  const [showUpdateIndicator, setShowUpdateIndicator] = useState(false);
  const hasUserInteracted = useRef(false);

  useEffect(() => {
    const interval = setInterval(() => {
      refetchGroup();
      refetchBalances();
      refetchSettlements();
      setLastUpdatedAt(Date.now());
      setShowUpdateIndicator(true);

      setTimeout(() => {
        setShowUpdateIndicator(false);
      }, 3000);
    }, 30000);

    return () => clearInterval(interval);
  }, [groupId]);

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const formatCurrency = (amount: bigint, currency: string) => {
    const value = Number(amount) / 100;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
    }).format(value);
  };

  const totalExpenses = group?.expenses.reduce((sum, exp) => sum + Number(exp.amount), 0) || 0;
  const myBalance = balances?.find((b) => b.userId === "current-user-id")?.amount || 0n;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto" />
          <p className="mt-4 text-slate-600 dark:text-slate-400">Loading group...</p>
        </div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Card className="max-w-md">
          <CardContent className="py-12 text-center">
            <p className="text-slate-600 dark:text-slate-400 mb-6">Group not found</p>
            <Button onClick={() => router.push("/dashboard")}>
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-indigo-50/30 dark:from-slate-950 dark:via-slate-900/50 dark:to-indigo-950/30">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-400/10 rounded-full blur-3xl" />
      </div>

      <div className="relative">
        <header className="border-b border-slate-200/60 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <Link href="/dashboard">
                  <Button variant="ghost" size="icon">
                    <ArrowLeft className="w-5 h-5" />
                  </Button>
                </Link>
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                    {group.name}
                  </h1>
                  {group.description && (
                    <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-1">
                      {group.description}
                    </p>
                  )}
                </div>
              </div>
              <Badge variant="outline" className="hidden sm:flex gap-1 border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300">
                <DollarSign className="w-3 h-3" />
                {group.currency}
              </Badge>
            </div>

              <div className="flex items-center gap-2 mt-4">
                <Button
                  variant={selectedTab === "expenses" ? "default" : "ghost"}
                  onClick={() => setSelectedTab("expenses")}
                  className="gap-2"
                >
                  <Receipt className="w-4 h-4" />
                  Expenses
                  {group.expenses.length > 0 && (
                    <Badge variant="secondary" className="ml-1">
                      {group.expenses.length}
                    </Badge>
                  )}
                </Button>
                <Button
                  variant={selectedTab === "balances" ? "default" : "ghost"}
                  onClick={() => setSelectedTab("balances")}
                  className="gap-2"
                >
                  <DollarSign className="w-4 h-4" />
                  Balances
                </Button>
                <Button
                  variant={selectedTab === "settlements" ? "default" : "ghost"}
                  onClick={() => setSelectedTab("settlements")}
                  className="gap-2"
                >
                  <PiggyBank className="w-4 h-4" />
                  Settlements
                  {settlements && settlements.length > 0 && (
                    <Badge variant="secondary" className="ml-1">
                      {settlements.length}
                    </Badge>
                  )}
                </Button>

                <div className="ml-auto flex items-center gap-2">
                  {showUpdateIndicator && (
                    <div className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 animate-pulse">
                      <RefreshCw className="w-3 h-3" />
                      Updated
                    </div>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      refetchGroup();
                      refetchBalances();
                      refetchSettlements();
                      setLastUpdatedAt(Date.now());
                    }}
                    title="Refresh"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                </div>
              </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-green-600 dark:text-green-400" />
                  Total Spent
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                  {formatCurrency(BigInt(totalExpenses), group.currency)}
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  Members
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                  {group.members.length}
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  Total Expenses
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                  {group.expenses.length}
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                  Your Balance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-2xl sm:text-3xl font-bold ${
                  myBalance > 0n
                    ? "text-green-600 dark:text-green-400"
                    : myBalance < 0n
                    ? "text-red-600 dark:text-red-400"
                    : "text-slate-900 dark:text-white"
                }`}>
                  {formatCurrency(myBalance, group.currency)}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex gap-4 mb-6">
            <Link href={`/group/${groupId}/expenses/new`} className="flex-1">
              <Button className="w-full gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
                <Plus className="w-4 h-4" />
                Add Expense
              </Button>
            </Link>
            <Link href={`/group/${groupId}/settlements`} className="flex-1">
              <Button variant="outline" className="w-full gap-2">
                <PiggyBank className="w-4 h-4" />
                View Settlements
              </Button>
            </Link>
          </div>

          {selectedTab === "expenses" && (
            <Card>
              <CardHeader>
                <CardTitle>Recent Expenses</CardTitle>
                <CardDescription>All expenses in this group</CardDescription>
              </CardHeader>
              <CardContent>
                {group.expenses.length === 0 ? (
                  <div className="text-center py-12">
                    <Receipt className="w-16 h-16 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
                    <p className="text-slate-600 dark:text-slate-400 mb-4">
                      No expenses yet
                    </p>
                    <Link href={`/group/${groupId}/expenses/new`}>
                      <Button>Add Your First Expense</Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {group.expenses.map((expense) => (
                      <div
                        key={expense.id}
                        className="flex items-start gap-4 p-4 rounded-lg border border-slate-200/60 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors"
                      >
                        <Avatar className="w-10 h-10 border-2 border-background dark:border-background">
                          {expense.paidByUser.image ? (
                            <AvatarImage src={expense.paidByUser.image} alt={expense.paidByUser.name || ""} />
                          ) : (
                            <AvatarFallback className="text-xs bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                              {getInitials(expense.paidByUser.name || "User")}
                            </AvatarFallback>
                          )}
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <p className="font-semibold text-slate-900 dark:text-white truncate">
                              {expense.description}
                            </p>
                            <p className="font-bold text-slate-900 dark:text-white flex-shrink-0">
                              {formatCurrency(expense.amount, expense.currency)}
                            </p>
                          </div>
                          <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                            <span className="flex items-center gap-1">
                              <User className="w-3 h-3" />
                              {expense.paidByUser.name}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {new Date(expense.date).toLocaleDateString()}
                            </span>
                            <span className="flex items-center gap-1">
                              <Receipt className="w-3 h-3" />
                              {expense.splits.length} split
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {selectedTab === "balances" && (
            <Card>
              <CardHeader>
                <CardTitle>Member Balances</CardTitle>
                <CardDescription>Who owes whom and how much</CardDescription>
              </CardHeader>
              <CardContent>
                {!balances || balances.length === 0 ? (
                  <div className="text-center py-12">
                    <DollarSign className="w-16 h-16 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
                    <p className="text-slate-600 dark:text-slate-400">
                      No balances to show
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {balances.map((balance) => (
                      <div
                        key={balance.userId}
                        className="flex items-center justify-between p-4 rounded-lg border border-slate-200/60 dark:border-slate-800"
                      >
                        <div className="flex items-center gap-3">
                          <Avatar className="w-10 h-10 border-2 border-background dark:border-background">
                            {balance.user?.image ? (
                              <AvatarImage src={balance.user.image} alt={balance.user.name || ""} />
                            ) : (
                              <AvatarFallback className="text-xs bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                                {getInitials(balance.user?.name || "User")}
                              </AvatarFallback>
                            )}
                          </Avatar>
                          <span className="font-medium text-slate-900 dark:text-white">
                            {balance.user?.name || "Unknown"}
                          </span>
                        </div>
                        <div className={`flex items-center gap-2 ${
                          balance.amount > 0n
                            ? "text-green-600 dark:text-green-400"
                            : balance.amount < 0n
                            ? "text-red-600 dark:text-red-400"
                            : "text-slate-900 dark:text-white"
                        }`}>
                          {balance.amount > 0n && <ArrowUpRight className="w-4 h-4" />}
                          {balance.amount < 0n && <ArrowDownLeft className="w-4 h-4" />}
                          {formatCurrency(balance.amount, balance.currency)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {selectedTab === "settlements" && (
            <Card>
              <CardHeader>
                <CardTitle>Optimal Settlements</CardTitle>
                <CardDescription>Minimum transactions to settle all debts</CardDescription>
              </CardHeader>
              <CardContent>
                {!settlements || settlements.length === 0 ? (
                  <div className="text-center py-12">
                    <PiggyBank className="w-16 h-16 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
                    <p className="text-slate-600 dark:text-slate-400">
                      All settled up!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {settlements.map((settlement) => (
                      <div
                        key={`${settlement.from}-${settlement.to}`}
                        className="flex items-center justify-between p-4 rounded-lg border border-slate-200/60 dark:border-slate-800"
                      >
                        <div className="flex items-center gap-2">
                          <Avatar className="w-8 h-8 border-2 border-background dark:border-background">
                            {settlement.fromUser?.image ? (
                              <AvatarImage src={settlement.fromUser.image} alt={settlement.fromUser.name || ""} />
                            ) : (
                              <AvatarFallback className="text-xs bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                                {getInitials(settlement.fromUser?.name || "User")}
                              </AvatarFallback>
                            )}
                          </Avatar>
                          <span className="text-sm text-slate-900 dark:text-white">
                            {settlement.fromUser?.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <ArrowRight className="w-5 h-5 text-slate-400" />
                          <span className="font-bold text-slate-900 dark:text-white">
                            {formatCurrency(settlement.amount, settlement.currency)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Avatar className="w-8 h-8 border-2 border-background dark:border-background">
                            {settlement.toUser?.image ? (
                              <AvatarImage src={settlement.toUser.image} alt={settlement.toUser.name || ""} />
                            ) : (
                              <AvatarFallback className="text-xs bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                                {getInitials(settlement.toUser?.name || "User")}
                              </AvatarFallback>
                            )}
                          </Avatar>
                          <span className="text-sm text-slate-900 dark:text-white">
                            {settlement.toUser?.name}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}
