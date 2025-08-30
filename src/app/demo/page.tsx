"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, CheckCircle, XCircle, Clock, Zap, Shield, Smartphone } from "lucide-react";
import Link from "next/link";
import QRCode from "@/components/QRCode";

export default function DemoPage() {
  const [demoRoomCode] = useState("123456");

  const features = [
    {
      name: "P2P File Transfer",
      status: "✅ Implemented",
      description: "WebRTC DataChannel with chunked streaming",
      details: "Direct browser-to-browser transfer, no server storage"
    },
    {
      name: "Signaling Server",
      status: "✅ Implemented", 
      description: "WebSocket server for WebRTC handshake",
      details: "Ephemeral rooms with 6-digit codes, auto-cleanup"
    },
    {
      name: "Modern UI",
      status: "✅ Implemented",
      description: "Responsive design with Tailwind CSS",
      details: "Glass-morphism cards, smooth animations, dark theme"
    },
    {
      name: "QR Code Generation",
      status: "✅ Implemented",
      description: "Dynamic QR codes for room sharing",
      details: "Styled QR codes with gradient colors"
    },
    {
      name: "File Upload",
      status: "✅ Implemented", 
      description: "Drag & drop and file picker",
      details: "Multiple file support, progress tracking"
    },
    {
      name: "Room Management",
      status: "✅ Implemented",
      description: "6-digit codes and room joining",
      details: "Auto-advance input, validation, connection status"
    },
    {
      name: "WebRTC Hook",
      status: "✅ Implemented",
      description: "useP2P hook for P2P communication",
      details: "Connection management, file transfer, error handling"
    },
    {
      name: "QR Code Scanning",
      status: "🔄 Coming Soon",
      description: "Camera-based QR code scanning",
      details: "Mobile camera access, automatic room joining"
    },
    {
      name: "TURN Relay",
      status: "🔄 Coming Soon", 
      description: "Fallback for strict NAT networks",
      details: "Coturn server integration, relay fallback"
    },
    {
      name: "PWA Support",
      status: "🔄 Coming Soon",
      description: "Installable web app",
      details: "Service worker, offline support, home screen install"
    }
  ];

  const upcomingFeatures = [
    "Clipboard sync between devices",
    "Multi-peer rooms for team sharing", 
    "Background receive notifications",
    "Resume interrupted transfers",
    "Screenshare support",
    "Advanced file compression",
    "End-to-end encryption (app layer)",
    "Transfer history and analytics"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center mb-8">
          <Link href="/">
            <Button variant="ghost" size="sm" className="text-slate-300 hover:text-white">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-white ml-4">AirBeam Demo & Status</h1>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Live Demo */}
          <div className="lg:col-span-2">
            <Card className="border-0 bg-slate-800/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Zap className="w-5 h-5 mr-2" />
                  Live Demo
                </CardTitle>
                <CardDescription className="text-slate-300">
                  Test the current AirBeam functionality
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <Tabs defaultValue="send" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="send">Send Files</TabsTrigger>
                    <TabsTrigger value="receive">Receive Files</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="send" className="space-y-4">
                    <div className="text-center">
                      <p className="text-slate-300 mb-4">Create a sharing room and generate QR code</p>
                      <div className="bg-white p-4 rounded-lg inline-block">
                        <QRCode 
                          value={`${window.location.origin}/receive?code=${demoRoomCode}`}
                          size={200}
                        />
                      </div>
                      <p className="text-slate-400 mt-2">Room Code: <span className="font-mono text-white">{demoRoomCode}</span></p>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="receive" className="space-y-4">
                    <div className="text-center">
                      <p className="text-slate-300 mb-4">Join a room using the code or QR</p>
                      <div className="bg-slate-700 p-6 rounded-lg">
                        <p className="text-slate-400 text-sm mb-2">Demo Room Code</p>
                        <div className="flex justify-center space-x-2">
                          {demoRoomCode.split('').map((digit, index) => (
                            <div
                              key={index}
                              className="w-12 h-12 bg-indigo-500 text-white text-2xl font-bold rounded-lg flex items-center justify-center"
                            >
                              {digit}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
                
                <div className="text-center">
                  <Link href="/send">
                    <Button size="lg" className="bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-600 hover:to-blue-600 mr-4">
                      Try Send Page
                    </Button>
                  </Link>
                  <Link href="/receive">
                    <Button size="lg" className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600">
                      Try Receive Page
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Status Overview */}
          <div className="space-y-6">
            <Card className="border-0 bg-slate-800/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white">Project Status</CardTitle>
                <CardDescription className="text-slate-300">
                  Current implementation progress
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-300">Core Features</span>
                    <span className="text-green-400 font-semibold">85%</span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: '85%' }}></div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-slate-300">UI/UX</span>
                    <span className="text-blue-400 font-semibold">90%</span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-2">
                    <div className="bg-blue-500 h-2 rounded-full" style={{ width: '90%' }}></div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-slate-300">P2P Engine</span>
                    <span className="text-yellow-400 font-semibold">75%</span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-2">
                    <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '75%' }}></div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 bg-slate-800/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white">Next Steps</CardTitle>
                <CardDescription className="text-slate-300">
                  Upcoming development priorities
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  {upcomingFeatures.map((feature, index) => (
                    <li key={index} className="flex items-start">
                      <Clock className="w-4 h-4 text-yellow-400 mr-2 mt-0.5 flex-shrink-0" />
                      <span className="text-slate-300">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Feature Status Grid */}
        <div className="mt-12">
          <Card className="border-0 bg-slate-800/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white">Feature Implementation Status</CardTitle>
              <CardDescription className="text-slate-300">
                Detailed breakdown of all planned features
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {features.map((feature, index) => (
                  <div key={index} className="flex items-start space-x-3 p-3 bg-slate-700/30 rounded-lg">
                    <div className="flex-shrink-0 mt-1">
                      {feature.status.includes("✅") ? (
                        <CheckCircle className="w-5 h-5 text-green-400" />
                      ) : feature.status.includes("🔄") ? (
                        <Clock className="w-5 h-5 text-yellow-400" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-400" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-medium text-white">{feature.name}</h4>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          feature.status.includes("✅") 
                            ? "bg-green-500/20 text-green-400"
                            : feature.status.includes("🔄")
                            ? "bg-yellow-500/20 text-yellow-400"
                            : "bg-red-500/20 text-red-400"
                        }`}>
                          {feature.status}
                        </span>
                      </div>
                      <p className="text-slate-300 text-sm mb-1">{feature.description}</p>
                      <p className="text-slate-400 text-xs">{feature.details}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
