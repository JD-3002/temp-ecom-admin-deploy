"use client";

import Link from "next/link";
import {
  ShoppingBag,
  Shield,
  Users,
  Zap,
  TrendingUp,
  Package,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LoginForm } from "./components/login-form";

export default function Login() {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-orange-50 via-amber-50 to-red-50 lg:flex-row">
      {/* Left Side - Branding (Purple Gradient like MediPlug but with E-commerce theme) */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-orange-600 via-red-600 to-pink-700 lg:flex lg:w-1/2">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 h-96 w-96 rounded-full bg-white blur-3xl"></div>
          <div className="absolute right-20 bottom-10 h-64 w-64 rounded-full bg-white blur-2xl"></div>
        </div>

        <div className="-mt-8 flex flex-col justify-center p-12 text-white">
          {/* Logo */}
          <div className="mb-8 flex items-center space-x-3">
            <div className="rounded-2xl bg-white/20 p-3 backdrop-blur-sm">
              <ShoppingBag className="h-12 w-12 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Desi Maange More</h1>
              <p className="text-sm text-orange-100">
                E-commerce Management Platform
              </p>
            </div>
          </div>

          {/* Main Content */}
          <div className="space-y-8">
            <div>
              <h2 className="mb-4 text-4xl leading-tight font-bold">
                Modern E-Commerce
                <span className="block bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                  Management
                </span>
              </h2>
              <p className="text-xl leading-relaxed text-orange-100">
                Streamline your e-commerce operations with our comprehensive
                management platform.
              </p>
            </div>

            {/* Features */}
            <div className="space-y-4">
              {[
                {
                  icon: Shield,
                  title: "Secure & Reliable",
                  desc: "Enterprise-grade security",
                },
                {
                  icon: TrendingUp,
                  title: "Real-time Analytics",
                  desc: "Track your sales instantly",
                },
                {
                  icon: Package,
                  title: "Smart Inventory",
                  desc: "Never run out of stock",
                },
              ].map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={index}
                    className="flex items-center space-x-4 rounded-2xl bg-white/10 p-4 backdrop-blur-sm"
                  >
                    <div className="rounded-xl bg-white/20 p-2">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{feature.title}</h3>
                      <p className="text-sm text-orange-100">{feature.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Stats */}
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex flex-1 flex-col justify-center px-8 py-12 lg:px-16">
        {/* Mobile Logo */}
        <div className="mb-8 flex items-center justify-center lg:hidden">
          <Link href="#" className="flex items-center gap-3">
            <div className="rounded-xl bg-orange-100 p-2">
              <ShoppingBag className="h-8 w-8 text-orange-600" />
            </div>
            <div>
              <span className="text-xl font-bold text-gray-900">
                Desi Maange More
              </span>
              <p className="text-sm text-gray-600">E-commerce Admin</p>
            </div>
          </Link>
        </div>

        <div className="mx-auto w-full max-w-md space-y-8">
          {/* Welcome */}
          <div className="space-y-2 text-center">
            <h2 className="text-3xl font-bold text-gray-900">Welcome Back</h2>
            <p className="text-gray-600">Sign in to access your dashboard</p>
          </div>

          {/* Login Card */}
          <Card className="border-0 bg-white/80 shadow-2xl shadow-orange-100/50 backdrop-blur-sm">
            <CardHeader className="pb-4 text-center">
              <CardTitle className="text-xl font-semibold text-gray-800">
                Sign In
              </CardTitle>
              <CardDescription className="text-gray-600">
                Enter your credentials to continue
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <LoginForm />
            </CardContent>
          </Card>

          {/* Trust Indicators */}
          <div className="grid grid-cols-3 gap-4 border-t border-gray-100 pt-4">
            <div className="text-center">
              <Shield className="mx-auto mb-1 h-6 w-6 text-orange-600" />
              <p className="text-xs text-gray-600">Secure</p>
            </div>
            <div className="text-center">
              <TrendingUp className="mx-auto mb-1 h-6 w-6 text-green-600" />
              <p className="text-xs text-gray-600">Analytics</p>
            </div>
            <div className="text-center">
              <Zap className="mx-auto mb-1 h-6 w-6 text-purple-600" />
              <p className="text-xs text-gray-600">Fast</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-xs text-gray-500">
          <p>© 2025 Desi Maange More. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}
