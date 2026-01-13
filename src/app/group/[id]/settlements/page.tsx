"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowUpRight,
  ArrowDownLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  XCircle,
  DollarSign,
  Users,
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Plus,
  AlertCircle,
} from "lucide-react";

export default function SettlementsPage() {
  const params = useParams();
  const router = useRouter();
  const groupId = params.id as string;

  const [isCustomSettlementOpen, setIsCustomSettlementOpen] = useState(false);
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [customAmount, setCustomAmount] = useState("");
  const [customNotes, setCustomNotes] = useState("");

  const { data: group, isLoading: isLoadingGroup } = trpc.groups.byId.useQuery({ id: groupId });
  const { data: balances, isLoading: isLoadingBalances } = trpc.settlements.calculateBalances.useQuery(
    { groupId },
    { enabled: !!groupId }
  );
  const { data: simplifiedSettlements, isLoading: isLoadingSettlements } =
    trpc.settlements.getSimplifiedSettlements.useQuery({ groupId }, { enabled: !!groupId });
  const { data: settlementHistory, isLoading: isLoadingHistory } = trpc.settlements.list.useQuery(
    { groupId },
    { enabled: !!groupId }
  );

  const createSettlementMutation = trpc.settlements.createSettlement.useMutation({
    onSuccess: () => {
      setIsCustomSettlementOpen(false);
      setCustomFrom("");
      setCustomTo("");
      setCustomAmount("");
      setCustomNotes("");
    },
  });

  const markCompletedMutation = trpc.settlements.markAsCompleted.useMutation();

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
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING":
        return (
          <Badge
            variant="outline"
            className="border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300"
          >
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
      case "COMPLETED":
        return (
          <Badge
            variant="outline"
            className="border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-950/50 text-green-700 dark:text-green-300"
          >
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Completed
          </Badge>
        );
      case "CANCELLED":
        return (
          <Badge
            variant="outline"
            className="border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300"
          >
            <XCircle className="w-3 h-3 mr-1" />
            Cancelled
          </Badge>
        );
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const handleCreateSettlement = (fromUserId: string, toUserId: string, amount: bigint) => {
    createSettlementMutation.mutate({
      groupId,
      fromUserId,
      toUserId,
      amount: amount.toString(),
      currency: group?.currency || "USD",
    });
  };

  const handleCreateCustomSettlement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customFrom || !customTo || !customAmount) return;

    const amount = parseFloat(customAmount);
    if (isNaN(amount) || amount <= 0) return;

    createSettlementMutation.mutate({
      groupId,
      fromUserId: customFrom,
      toUserId: customTo,
      amount: customAmount,
      currency: group?.currency || "USD",
      notes: customNotes,
    });
  };

  const handleMarkCompleted = (settlementId: string) => {
    markCompletedMutation.mutate({ id: settlementId });
  };

  if (isLoadingGroup || isLoadingBalances || isLoadingSettlements || isLoadingHistory) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50/20 to-teal-50/30 dark:from-slate-950 dark:via-emerald-950/20 dark:to-teal-950/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-1/3 mb-4" />
            <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50/20 to-teal-50/30 dark:from-slate-950 dark:via-emerald-950/20 dark:to-teal-950/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <Card>
            <CardContent className="py-16 text-center">
              <AlertCircle className="mx-auto w-16 h-16 text-amber-600 dark:text-amber-400 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Group not found</h3>
              <p className="text-slate-600 dark:text-slate-400 mb-6">
                The group you're looking for doesn't exist or you don't have access.
              </p>
              <Button onClick={() => router.push("/dashboard")}>Back to Dashboard</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const currency = group.currency || "USD";

  const totalOwed =
    balances?.filter((b) => b.amount < 0n).reduce((sum, b) => sum + b.amount, 0n) || 0n;
  const totalOwedAbs = totalOwed < 0n ? -totalOwed : 0n;
  const totalReceivable = balances?.filter((b) => b.amount > 0n).reduce((sum, b) => sum + b.amount, 0n) || 0n;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50/20 to-teal-50/30 dark:from-slate-950 dark:via-emerald-950/20 dark:to-teal-950/30">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-emerald-400/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-teal-400/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-green-400/5 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push(`/dashboard/${groupId}`)}
            className="mb-4 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/50 text-slate-600 dark:text-slate-400"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Group
          </Button>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-2">
                Settlements & Balances
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                {group.name} · {currency}
              </p>
            </div>
            <Dialog open={isCustomSettlementOpen} onOpenChange={setIsCustomSettlementOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700">
                  <Plus className="w-4 h-4" />
                  Create Settlement
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    Create Custom Settlement
                  </DialogTitle>
                  <DialogDescription>
                    Record a payment between group members manually
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreateCustomSettlement} className="space-y-4 py-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">From (Payer) *</label>
                    <Select value={customFrom} onValueChange={setCustomFrom}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select payer" />
                      </SelectTrigger>
                      <SelectContent>
                        {group.members.map((member) => (
                          <SelectItem key={member.user.id} value={member.user.id}>
                            <div className="flex items-center gap-2">
                              <Avatar className="w-5 h-5">
                                {member.user.image ? (
                                  <AvatarImage src={member.user.image} alt={member.user.name || ""} />
                                ) : (
                                  <AvatarFallback className="text-xs bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
                                    {getInitials(member.user.name || "User")}
                                  </AvatarFallback>
                                )}
                              </Avatar>
                              {member.user.name}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">To (Receiver) *</label>
                    <Select value={customTo} onValueChange={setCustomTo}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select receiver" />
                      </SelectTrigger>
                      <SelectContent>
                        {group.members.map((member) => (
                          <SelectItem key={member.user.id} value={member.user.id}>
                            <div className="flex items-center gap-2">
                              <Avatar className="w-5 h-5">
                                {member.user.image ? (
                                  <AvatarImage src={member.user.image} alt={member.user.name || ""} />
                                ) : (
                                  <AvatarFallback className="text-xs bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
                                    {getInitials(member.user.name || "User")}
                                  </AvatarFallback>
                                )}
                              </Avatar>
                              {member.user.name}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Amount ({currency}) *</label>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={customAmount}
                      onChange={(e) => setCustomAmount(e.target.value)}
                      min="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Notes (Optional)</label>
                    <Input
                      placeholder="e.g., Paid in cash"
                      value={customNotes}
                      onChange={(e) => setCustomNotes(e.target.value)}
                    />
                  </div>
                </form>
                <DialogFooter>
                  <Button
                    onClick={handleCreateCustomSettlement}
                    disabled={createSettlementMutation.isPending || !customFrom || !customTo || !customAmount}
                    className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                  >
                    {createSettlementMutation.isPending ? "Creating..." : "Create Settlement"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-8">
          <Card className="relative overflow-hidden group hover:shadow-lg transition-all duration-300 border-slate-200/60 dark:border-slate-800">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-red-500/10 to-rose-500/10 rounded-full blur-2xl group-hover:from-red-500/20 group-hover:to-rose-500/20 transition-all duration-300" />
            <CardHeader>
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                <TrendingDown className="w-4 h-4 text-red-600 dark:text-red-400" />
                Total Owed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl sm:text-4xl font-bold text-red-600 dark:text-red-400">
                {formatCurrency(totalOwedAbs, currency)}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-500 mt-2">
                {balances?.filter((b) => b.amount < 0n).length || 0} member(s) owe money
              </p>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden group hover:shadow-lg transition-all duration-300 border-slate-200/60 dark:border-slate-800">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-500/10 to-emerald-500/10 rounded-full blur-2xl group-hover:from-green-500/20 group-hover:to-emerald-500/20 transition-all duration-300" />
            <CardHeader>
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />
                Total Receivable
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl sm:text-4xl font-bold text-green-600 dark:text-green-400">
                {formatCurrency(totalReceivable, currency)}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-500 mt-2">
                {balances?.filter((b) => b.amount > 0n).length || 0} member(s) are owed money
              </p>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden group hover:shadow-lg transition-all duration-300 border-slate-200/60 dark:border-slate-800">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 rounded-full blur-2xl group-hover:from-emerald-500/20 group-hover:to-teal-500/20 transition-all duration-300" />
            <CardHeader>
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Total Members
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
                {group.members.length}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-500 mt-2">
                {balances?.filter((b) => b.amount === 0n).length || 0} member(s) settled up
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card className="border-slate-200/60 dark:border-slate-800 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                Member Balances
              </CardTitle>
              <CardDescription>
                See who owes money and who should be paid back
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!balances || balances.length === 0 ? (
                <div className="py-8 text-center">
                  <CheckCircle2 className="mx-auto w-12 h-12 text-emerald-600 dark:text-emerald-400 mb-3" />
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    All balances are settled! 🎉
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {balances.map((balance) => {
                    const isPositive = balance.amount > 0n;
                    const isNegative = balance.amount < 0n;
                    const isZero = balance.amount === 0n;

                    return (
                      <div
                        key={balance.userId}
                        className={`flex items-center justify-between p-3 rounded-lg border transition-all duration-200 ${
                          isPositive
                            ? "bg-green-50/50 dark:bg-green-950/30 border-green-200 dark:border-green-800"
                            : isNegative
                            ? "bg-red-50/50 dark:bg-red-950/30 border-red-200 dark:border-red-800"
                            : "bg-slate-50/50 dark:bg-slate-950/30 border-slate-200 dark:border-slate-800"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Avatar className="w-10 h-10">
                            {balance.user?.image ? (
                              <AvatarImage src={balance.user.image} alt={balance.user.name || ""} />
                            ) : (
                              <AvatarFallback
                                className={`text-sm ${
                                  isPositive
                                    ? "bg-gradient-to-br from-green-500 to-emerald-600"
                                    : isNegative
                                    ? "bg-gradient-to-br from-red-500 to-rose-600"
                                    : "bg-gradient-to-br from-slate-500 to-slate-600"
                                } text-white`}
                              >
                                {getInitials(balance.user?.name || "User")}
                              </AvatarFallback>
                            )}
                          </Avatar>
                          <div>
                            <div className="font-medium text-slate-900 dark:text-white">
                              {balance.user?.name}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {balance.user?.email}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {isPositive && (
                            <ArrowUpRight className="w-4 h-4 text-green-600 dark:text-green-400" />
                          )}
                          {isNegative && (
                            <ArrowDownLeft className="w-4 h-4 text-red-600 dark:text-red-400" />
                          )}
                          <span
                            className={`font-semibold ${
                              isPositive
                                ? "text-green-600 dark:text-green-400"
                                : isNegative
                                ? "text-red-600 dark:text-red-400"
                                : "text-slate-600 dark:text-slate-400"
                            }`}
                          >
                            {isNegative && "-"}
                            {formatCurrency(balance.amount < 0n ? 0n - balance.amount : balance.amount, currency)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-slate-200/60 dark:border-slate-800 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                Settlement Recommendations
              </CardTitle>
              <CardDescription>
                Optimal payments to settle all debts efficiently
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!simplifiedSettlements || simplifiedSettlements.length === 0 ? (
                <div className="py-8 text-center">
                  <CheckCircle2 className="mx-auto w-12 h-12 text-emerald-600 dark:text-emerald-400 mb-3" />
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    No settlements needed! Everything is balanced.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {simplifiedSettlements.map((settlement, index) => (
                    <div
                      key={`${settlement.from}-${settlement.to}-${index}`}
                      className="p-4 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-50/50 to-teal-50/50 dark:from-emerald-950/30 dark:to-teal-950/30"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <Avatar className="w-8 h-8">
                          {settlement.fromUser?.image ? (
                            <AvatarImage src={settlement.fromUser.image} alt={settlement.fromUser.name || ""} />
                          ) : (
                            <AvatarFallback className="text-xs bg-gradient-to-br from-red-500 to-rose-600 text-white">
                              {getInitials(settlement.fromUser?.name || "User")}
                            </AvatarFallback>
                          )}
                        </Avatar>
                        <ArrowRight className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                        <Avatar className="w-8 h-8">
                          {settlement.toUser?.image ? (
                            <AvatarImage src={settlement.toUser.image} alt={settlement.toUser.name || ""} />
                          ) : (
                            <AvatarFallback className="text-xs bg-gradient-to-br from-green-500 to-emerald-600 text-white">
                              {getInitials(settlement.toUser?.name || "User")}
                            </AvatarFallback>
                          )}
                        </Avatar>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-slate-900 dark:text-white text-sm">
                            {settlement.fromUser?.name} pays {settlement.toUser?.name}
                          </div>
                          <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                            {formatCurrency(settlement.amount, settlement.currency)}
                          </div>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => handleCreateSettlement(settlement.from, settlement.to, settlement.amount)}
                          disabled={createSettlementMutation.isPending}
                          className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                        >
                          {createSettlementMutation.isPending ? "Creating..." : "Settle Up"}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="border-slate-200/60 dark:border-slate-800 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              Settlement History
            </CardTitle>
            <CardDescription>
              Track all settlement transactions
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!settlementHistory || settlementHistory.length === 0 ? (
              <div className="py-8 text-center">
                <Clock className="mx-auto w-12 h-12 text-slate-400 mb-3" />
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  No settlement history yet
                </p>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>From</TableHead>
                      <TableHead>To</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {settlementHistory.map((settlement) => {
                      const canMarkCompleted = settlement.status === "PENDING";
                      return (
                        <TableRow key={settlement.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Avatar className="w-6 h-6">
                                {settlement.fromUser?.image ? (
                                  <AvatarImage src={settlement.fromUser.image} alt={settlement.fromUser.name || ""} />
                                ) : (
                                  <AvatarFallback className="text-xs bg-gradient-to-br from-red-500 to-rose-600 text-white">
                                    {getInitials(settlement.fromUser?.name || "U")}
                                  </AvatarFallback>
                                )}
                              </Avatar>
                              <span className="text-sm font-medium">{settlement.fromUser?.name}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Avatar className="w-6 h-6">
                                {settlement.toUser?.image ? (
                                  <AvatarImage src={settlement.toUser.image} alt={settlement.toUser.name || ""} />
                                ) : (
                                  <AvatarFallback className="text-xs bg-gradient-to-br from-green-500 to-emerald-600 text-white">
                                    {getInitials(settlement.toUser?.name || "U")}
                                  </AvatarFallback>
                                )}
                              </Avatar>
                              <span className="text-sm font-medium">{settlement.toUser?.name}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="font-semibold text-slate-900 dark:text-white">
                              {formatCurrency(settlement.amount, settlement.currency)}
                            </span>
                          </TableCell>
                          <TableCell>{getStatusBadge(settlement.status)}</TableCell>
                          <TableCell className="text-sm text-slate-600 dark:text-slate-400">
                            {new Date(settlement.createdAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-right">
                            {canMarkCompleted && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleMarkCompleted(settlement.id)}
                                disabled={markCompletedMutation.isPending}
                                className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                              >
                                <CheckCircle2 className="w-4 h-4 mr-1" />
                                Mark Paid
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
