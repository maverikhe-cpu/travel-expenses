"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { trpc } from "@/lib/trpc-provider";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Bed,
  Plane,
  Utensils,
  Activity,
  ShoppingBag,
  MoreHorizontal,
  ArrowLeft,
  Upload,
  Calculator,
  Users,
  DollarSign,
  Calendar,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

const expenseFormSchema = z.object({
  description: z.string().min(1, "Description is required").max(500),
  amount: z.string().refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
    message: "Amount must be greater than 0",
  }),
  category: z.enum(["ACCOMMODATION", "TRANSPORTATION", "FOOD", "ACTIVITIES", "SHOPPING", "OTHERS"]),
  splitType: z.enum(["EQUAL", "UNEQUAL", "SHARES", "PERCENTAGE"]),
  date: z.string().optional(),
  receiptUrl: z.string().optional(),
  participants: z.array(
    z.object({
      userId: z.string(),
      selected: z.boolean(),
      exactAmount: z.string().optional(),
      shares: z.string().optional(),
      percentage: z.string().optional(),
    })
  ),
});

type ExpenseFormValues = z.infer<typeof expenseFormSchema>;

const CATEGORY_CONFIG = {
  ACCOMMODATION: {
    label: "Accommodation",
    icon: Bed,
    color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800",
  },
  TRANSPORTATION: {
    label: "Transportation",
    icon: Plane,
    color: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-800",
  },
  FOOD: {
    label: "Food & Dining",
    icon: Utensils,
    color: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-800",
  },
  ACTIVITIES: {
    label: "Activities",
    icon: Activity,
    color: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-200 dark:border-green-800",
  },
  SHOPPING: {
    label: "Shopping",
    icon: ShoppingBag,
    color: "bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-200 dark:border-pink-800",
  },
  OTHERS: {
    label: "Others",
    icon: MoreHorizontal,
    color: "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800",
  },
};

const SPLIT_TYPE_CONFIG = {
  EQUAL: {
    label: "Equal Split",
    description: "Divide expense equally among all participants",
    icon: Calculator,
  },
  UNEQUAL: {
    label: "Unequal Amounts",
    description: "Specify exact amount for each participant",
    icon: DollarSign,
  },
  SHARES: {
    label: "By Shares",
    description: "Assign shares, then split proportionally",
    icon: Activity,
  },
  PERCENTAGE: {
    label: "By Percentage",
    description: "Assign percentage to each participant (must total 100%)",
    icon: Calculator,
  },
};

export default function NewExpensePage() {
  const params = useParams();
  const router = useRouter();
  const groupId = params.id as string;

  const { data: group, isLoading } = trpc.groups.byId.useQuery({ id: groupId });

  const form = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseFormSchema),
    defaultValues: {
      description: "",
      amount: "",
      category: "FOOD",
      splitType: "EQUAL",
      date: new Date().toISOString().split("T")[0],
      receiptUrl: "",
      participants: [],
    },
  });

  const createExpenseMutation = trpc.expenses.create.useMutation({
    onSuccess: () => {
      router.push(`/dashboard/${groupId}`);
    },
  });

  useEffect(() => {
    if (group?.members) {
      const initialParticipants = group.members.map((member) => ({
        userId: member.user.id,
        selected: true,
        exactAmount: "",
        shares: "1",
        percentage: "",
      }));
      form.setValue("participants", initialParticipants);
    }
  }, [group, form]);

  const watchAmount = form.watch("amount");
  const watchSplitType = form.watch("splitType");
  const watchParticipants = form.watch("participants");

  const getSplitPreview = () => {
    const amount = parseFloat(watchAmount) || 0;
    const selectedParticipants = watchParticipants.filter((p) => p.selected);

    if (selectedParticipants.length === 0 || amount === 0) return [];

    switch (watchSplitType) {
      case "EQUAL":
        const equalShare = amount / selectedParticipants.length;
        return selectedParticipants.map((p) => ({
          userId: p.userId,
          amount: equalShare,
        }));

      case "UNEQUAL":
        return selectedParticipants.map((p) => ({
          userId: p.userId,
          amount: parseFloat(p.exactAmount || "0"),
        }));

      case "SHARES":
        const totalShares = selectedParticipants.reduce((sum, p) => sum + (parseFloat(p.shares || "0") || 0), 0);
        if (totalShares === 0) return [];
        return selectedParticipants.map((p) => ({
          userId: p.userId,
          amount: (amount * (parseFloat(p.shares || "0") || 0)) / totalShares,
        }));

      case "PERCENTAGE":
        return selectedParticipants.map((p) => ({
          userId: p.userId,
          amount: (amount * (parseFloat(p.percentage || "0") || 0)) / 100,
        }));

      default:
        return [];
    }
  };

  const splitPreview = getSplitPreview();
  const totalSplit = splitPreview.reduce((sum, p) => sum + p.amount, 0);
  const isValidSplit = Math.abs(totalSplit - (parseFloat(watchAmount) || 0)) < 0.01;

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const handleSubmit = (data: ExpenseFormValues) => {
    const selectedParticipants = data.participants.filter((p) => p.selected);

    if (selectedParticipants.length === 0) {
      form.setError("participants", { message: "At least one participant must be selected" });
      return;
    }

    if (watchSplitType === "PERCENTAGE") {
      const totalPercentage = selectedParticipants.reduce((sum, p) => sum + (parseFloat(p.percentage || "0") || 0), 0);
      if (Math.abs(totalPercentage - 100) > 0.01) {
        form.setError("participants", { message: `Percentages must sum to 100% (currently ${totalPercentage}%)` });
        return;
      }
    }

    const mutationData = {
      groupId,
      description: data.description,
      amount: data.amount,
      currency: group?.currency || "USD",
      splitType: data.splitType,
      category: data.category,
      date: data.date ? new Date(data.date) : undefined,
      receiptUrl: data.receiptUrl,
      participants: selectedParticipants.map((p) => ({
        userId: p.userId,
        exactAmount: data.splitType === "UNEQUAL" ? p.exactAmount : undefined,
        shares: data.splitType === "SHARES" ? parseFloat(p.shares || "0") : undefined,
        percentage: data.splitType === "PERCENTAGE" ? parseFloat(p.percentage || "0") : undefined,
      })),
    };

    createExpenseMutation.mutate(mutationData);
  };

  const toggleParticipant = (userId: string) => {
    const updated = watchParticipants.map((p) =>
      p.userId === userId ? { ...p, selected: !p.selected } : p
    );
    form.setValue("participants", updated);
  };

  const updateParticipantValue = (userId: string, field: "exactAmount" | "shares" | "percentage", value: string) => {
    const updated = watchParticipants.map((p) =>
      p.userId === userId ? { ...p, [field]: value } : p
    );
    form.setValue("participants", updated);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-amber-50/20 to-orange-50/30 dark:from-slate-950 dark:via-amber-950/20 dark:to-orange-950/30">
        <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
            <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-amber-50/20 to-orange-50/30 dark:from-slate-950 dark:via-amber-950/20 dark:to-orange-950/30">
        <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
          <Card>
            <CardContent className="py-16 text-center">
              <AlertCircle className="mx-auto w-16 h-16 text-amber-600 dark:text-amber-400 mb-4" />
              <h3 className="text-xl font-semibold mb-2">Group not found</h3>
              <p className="text-slate-600 dark:text-slate-400 mb-6">The group you're looking for doesn't exist or you don't have access.</p>
              <Button onClick={() => router.push("/dashboard")}>Back to Dashboard</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-amber-50/20 to-orange-50/30 dark:from-slate-950 dark:via-amber-950/20 dark:to-orange-950/30">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-amber-400/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-orange-400/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-rose-400/5 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push(`/dashboard/${groupId}`)}
            className="mb-4 hover:bg-amber-50/50 dark:hover:bg-amber-950/50 text-slate-600 dark:text-slate-400"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Group
          </Button>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-2">
                Add New Expense
              </h1>
              <p className="text-slate-600 dark:text-slate-400">
                {group.name} · {group.currency}
              </p>
            </div>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <Card className="border-slate-200/60 dark:border-slate-800 shadow-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                      Expense Details
                    </CardTitle>
                    <CardDescription>Enter the basic information about this expense</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description *</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., Dinner at restaurant, Train tickets to Paris"
                              {...field}
                              className="focus-visible:ring-amber-500/50"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="amount"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Amount *</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                step="0.01"
                                placeholder="0.00"
                                {...field}
                                className="focus-visible:ring-amber-500/50"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="date"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Date</FormLabel>
                            <FormControl>
                              <Input
                                type="date"
                                {...field}
                                className="focus-visible:ring-amber-500/50"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="focus-visible:ring-amber-500/50">
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Object.entries(CATEGORY_CONFIG).map(([key, config]) => (
                                <SelectItem key={key} value={key}>
                                  <div className="flex items-center gap-2">
                                    <config.icon className="w-4 h-4" />
                                    {config.label}
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="receiptUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Receipt (Optional)</FormLabel>
                          <FormControl>
                            <div className="flex gap-2">
                              <Input
                                placeholder="https://..."
                                {...field}
                                className="focus-visible:ring-amber-500/50"
                              />
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="shrink-0"
                              >
                                <Upload className="w-4 h-4" />
                              </Button>
                            </div>
                          </FormControl>
                          <FormDescription>
                            Upload a receipt for documentation (coming soon)
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                <Card className="border-slate-200/60 dark:border-slate-800 shadow-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                      Split Configuration
                    </CardTitle>
                    <CardDescription>How should this expense be split?</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <FormField
                      control={form.control}
                      name="splitType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Split Type</FormLabel>
                          <FormControl>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                              {Object.entries(SPLIT_TYPE_CONFIG).map(([key, config]) => (
                                <button
                                  key={key}
                                  type="button"
                                  onClick={() => field.onChange(key)}
                                  className={`
                                    relative flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all duration-200
                                    ${field.value === key
                                      ? "border-amber-500 bg-amber-50/50 dark:bg-amber-950/50"
                                      : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                                    }
                                  `}
                                >
                                  <config.icon className="w-6 h-6" />
                                  <div className="text-center">
                                    <div className="text-sm font-medium text-slate-900 dark:text-white">
                                      {config.label}
                                    </div>
                                  </div>
                                </button>
                              ))}
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Split Type Description */}
                    <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-4">
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {SPLIT_TYPE_CONFIG[watchSplitType].description}
                      </p>
                    </div>

                    {/* Participants Section */}
                    <div>
                      <FormLabel>Participants</FormLabel>
                      <FormDescription className="mb-4">
                        Select who will be included in this split
                      </FormDescription>
                      <div className="space-y-3">
                        {group.members.map((member) => {
                          const participant = watchParticipants.find((p) => p.userId === member.user.id);
                          if (!participant) return null;

                          const CategoryIcon = CATEGORY_CONFIG[form.watch("category")].icon;

                          return (
                            <div
                              key={member.user.id}
                              className={`
                                flex items-center gap-4 p-4 rounded-lg border transition-all duration-200
                                ${participant.selected
                                  ? "border-amber-500 bg-amber-50/50 dark:bg-amber-950/50"
                                  : "border-slate-200 dark:border-slate-800 opacity-60"
                                }
                              `}
                             >
                               <div className="flex items-center gap-3 flex-1 min-w-0">
                                <button
                                  type="button"
                                  onClick={() => toggleParticipant(member.user.id)}
                                  className={`
                                    shrink-0 w-6 h-6 rounded border-2 flex items-center justify-center transition-all
                                    ${participant.selected
                                      ? "bg-amber-500 border-amber-500 text-white"
                                      : "border-slate-300 dark:border-slate-600 hover:border-amber-500"
                                    }
                                  `}
                                >
                                  {participant.selected && <CheckCircle2 className="w-4 h-4" />}
                                </button>
                                <Avatar className="w-10 h-10 shrink-0">
                                  {member.user.image ? (
                                    <AvatarImage src={member.user.image} alt={member.user.name || ""} />
                                  ) : (
                                    <AvatarFallback className="bg-gradient-to-br from-amber-500 to-orange-600 text-white text-sm">
                                      {getInitials(member.user.name || "User")}
                                    </AvatarFallback>
                                  )}
                                </Avatar>
                                <div className="min-w-0">
                                  <div className="font-medium text-slate-900 dark:text-white truncate">
                                    {member.user.name}
                                  </div>
                                  <div className="text-sm text-slate-500 dark:text-slate-400 truncate">
                                    {member.user.email}
                                  </div>
                                </div>
                              </div>

                              {/* Split Input based on type */}
                              {participant.selected && (
                                <div className="w-32 sm:w-40">
                                  {watchSplitType === "UNEQUAL" && (
                                    <Input
                                      type="number"
                                      step="0.01"
                                      placeholder="0.00"
                                      value={participant.exactAmount}
                                      onChange={(e) => updateParticipantValue(member.user.id, "exactAmount", e.target.value)}
                                      className="focus-visible:ring-amber-500/50"
                                    />
                                  )}
                                  {watchSplitType === "SHARES" && (
                                    <Input
                                      type="number"
                                      step="1"
                                      placeholder="1"
                                      value={participant.shares}
                                      onChange={(e) => updateParticipantValue(member.user.id, "shares", e.target.value)}
                                      className="focus-visible:ring-amber-500/50"
                                    />
                                  )}
                                  {watchSplitType === "PERCENTAGE" && (
                                    <Input
                                      type="number"
                                      step="1"
                                      placeholder="0"
                                      value={participant.percentage}
                                      onChange={(e) => updateParticipantValue(member.user.id, "percentage", e.target.value)}
                                      className="focus-visible:ring-amber-500/50"
                                    />
                                  )}
                                 </div>
                              )}

                              {participant.selected && (
                                <div className="w-28 sm:w-32 text-right">
                                  <div className="text-sm text-slate-500 dark:text-slate-400">
                                    Share:
                                  </div>
                                  <div className="font-semibold text-slate-900 dark:text-white">
                                    {splitPreview.find((p) => p.userId === member.user.id)?.amount.toFixed(2) || "0.00"} {group.currency}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

{watchSplitType !== "EQUAL" && (
  <div className={`
    flex items-center gap-2 p-4 rounded-lg
    ${isValidSplit ? "bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400" : "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400"}
  `}>
    {isValidSplit ? (
      <CheckCircle2 className="w-5 h-5" />
    ) : (
      <AlertCircle className="w-5 h-5" />
    )}
    <div className="text-sm">
      {isValidSplit ? (
        <span>Split is valid! Total: {totalSplit.toFixed(2)} {group.currency}</span>
      ) : (
        <span>Split doesn't match total. Current: {totalSplit.toFixed(2)} {group.currency}, Expected: {parseFloat(watchAmount).toFixed(2)} {group.currency}</span>
      )}
    </div>
  </div>
      )}
</CardContent>
</Card>
</div>

<div className="lg:col-span-1">
  <Card className="sticky top-6 border-slate-200/60 dark:border-slate-800 shadow-sm">
    <CardHeader>
      <CardTitle className="flex items-center gap-2">
        <Calculator className="w-5 h-5 text-amber-600 dark:text-amber-400" />
        Split Preview
      </CardTitle>
      <CardDescription>See how expense will be split</CardDescription>
    </CardHeader>
    <CardContent className="space-y-4">
      <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg p-6 text-white">
        <div className="text-sm font-medium opacity-90 mb-1">Total Amount</div>
        <div className="text-3xl sm:text-4xl font-bold">
          {(parseFloat(watchAmount) || 0).toFixed(2)} {group.currency}
        </div>
        <div className="text-sm opacity-80 mt-1">
          {CATEGORY_CONFIG[form.watch("category")].label}
        </div>
      </div>

      <div>
        <div className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
          Breakdown ({watchSplitType})
        </div>
        <div className="space-y-3">
          {splitPreview.map((split) => {
            const member = group.members.find((m) => m.user.id === split.userId);
            if (!member) return null;

            const selectedParticipant = watchParticipants.find((p) => p.userId === split.userId);
            if (!selectedParticipant?.selected) return null;

            const amount = parseFloat(watchAmount) || 0;
            const percentage = amount > 0 ? (split.amount / amount) * 100 : 0;

            return (
              <div key={split.userId} className="flex items-center gap-3">
                <Avatar className="w-8 h-8 shrink-0">
                  {member.user.image ? (
                    <AvatarImage src={member.user.image} alt={member.user.name || ""} />
                  ) : (
                    <AvatarFallback className="text-xs bg-gradient-to-br from-amber-500 to-orange-600 text-white">
                      {getInitials(member.user.name || "User")}
                    </AvatarFallback>
                  )}
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-slate-900 dark:text-white text-sm truncate">
                    {member.user.name}
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mt-1">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-orange-600 rounded-full transition-all duration-300"
                      style={{ width: `${Math.max(5, percentage)}%` }}
                    />
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-semibold text-slate-900 dark:text-white text-sm">
                    {split.amount.toFixed(2)}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {percentage.toFixed(0)}%
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-center p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg">
        <Badge variant="outline" className="border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300">
          {SPLIT_TYPE_CONFIG[watchSplitType].label}
        </Badge>
      </div>

      <Button
        type="submit"
        className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white"
        disabled={createExpenseMutation.isPending || (watchSplitType !== "EQUAL" && !isValidSplit)}
      >
        {createExpenseMutation.isPending ? "Creating Expense..." : "Create Expense"}
      </Button>

      {form.formState.errors.participants && (
        <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/30 rounded-lg">
          <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
          <div className="text-sm text-red-700 dark:text-red-400">
            {form.formState.errors.participants.message}
          </div>
        </div>
      )}
    </CardContent>
  </Card>
</div>
</div>
</form>
</Form>
</div>
</div>
  );
}
