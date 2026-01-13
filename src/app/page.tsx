"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Plane, Users, Receipt, Sparkles, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function HomePage() {
  const features = [
    {
      icon: <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />,
      title: "Multi-User Collaboration",
      description: "Share expenses with friends and family in real-time",
    },
    {
      icon: <Receipt className="w-6 h-6 text-green-600 dark:text-green-400" />,
      title: "Smart Expense Tracking",
      description: "Track every expense with categories and receipts",
    },
    {
      icon: <Sparkles className="w-6 h-6 text-purple-600 dark:text-purple-400" />,
      title: "Automatic Splitting",
      description: "AA split, unequal, percentage, or share-based splitting",
    },
    {
      icon: <Plane className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />,
      title: "Instant Settlements",
      description: "Calculate optimal settlements in one click",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-indigo-50/30 dark:from-slate-950 dark:via-slate-900/50 dark:to-indigo-950/30">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-400/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-400/5 rounded-full blur-3xl" />
      </div>

      <nav className="relative border-b border-slate-200/60 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
              <Plane className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900 dark:text-white">
              Travel Expenses
            </span>
          </div>
          <div className="flex gap-3">
            <Link href="/auth/signin">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/auth/signin">
              <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="text-center mb-16 sm:mb-24">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white mb-6 tracking-tight">
            Track Travel Expenses{" "}
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Together
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-8 sm:mb-10">
            The easiest way to split expenses with your travel companions.
            No more awkward conversations about who owes what.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/signin">
              <Button
                size="lg"
                className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-base sm:text-lg"
              >
                Start Tracking Now
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Link href="/auth/signin">
              <Button size="lg" variant="outline" className="text-base sm:text-lg">
                Watch Demo
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16 sm:mb-24">
          {features.map((feature, index) => (
            <Card
              key={index}
              className="relative overflow-hidden border-slate-200/60 dark:border-slate-800 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-slate-50/0 via-blue-50/0 to-indigo-50/0 dark:from-slate-900/0 dark:via-blue-900/0 dark:to-indigo-900/0 hover:from-blue-50/30 hover:via-indigo-50/30 hover:to-purple-50/30 dark:hover:from-blue-900/20 dark:hover:via-indigo-900/20 dark:hover:to-purple-900/20 transition-all duration-300 pointer-events-none" />
              <CardHeader>
                <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center mb-3">
                  {feature.icon}
                </div>
                <CardTitle className="text-lg font-semibold">
                  {feature.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm sm:text-base">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 p-8 sm:p-12 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4">
            How It Works
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 mt-8">
            <div className="space-y-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto text-white font-bold text-lg">
                1
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-white">
                Create a Group
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Start a new travel group and invite your companions
              </p>
            </div>
            <div className="space-y-3">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto text-white font-bold text-lg">
                2
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-white">
                Add Expenses
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Log expenses and choose how to split them
              </p>
            </div>
            <div className="space-y-3">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center mx-auto text-white font-bold text-lg">
                3
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-white">
                Settle Up
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Calculate optimal settlements with one click
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative border-t border-slate-200/60 dark:border-slate-800 mt-16 sm:mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-sm text-slate-600 dark:text-slate-400">
          <p>© 2026 Travel Expenses. Built with Next.js, Prisma, and tRPC.</p>
        </div>
      </footer>
    </div>
  );
}
