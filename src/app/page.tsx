import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Send, Download, Zap, Shield, Smartphone, Monitor } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900">
      {/* Header */}
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-indigo-500 to-blue-500 rounded-2xl mb-6">
            <Zap className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-5xl font-bold text-white mb-4">
            AirBeam
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto">
            Open a link. Scan a code. Sent.
          </p>
          <p className="text-slate-400 mt-2">
            Premium, privacy-first, browser-to-browser sharing
          </p>
        </div>

        {/* Main Actions */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-16">
          <Link href="/send">
            <Card className="group hover:scale-105 transition-all duration-300 cursor-pointer border-0 bg-gradient-to-br from-indigo-500/20 to-blue-500/20 backdrop-blur-sm hover:from-indigo-500/30 hover:to-blue-500/30">
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 bg-gradient-to-r from-indigo-500 to-blue-500 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Send className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-2xl text-white">Send Files</CardTitle>
                <CardDescription className="text-slate-300">
                  Share files, text, and clipboard instantly
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-slate-400 mb-4">
                  Drag & drop files or paste text to create a sharing room
                </p>
                <Button size="lg" className="w-full bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-600 hover:to-blue-600">
                  Start Sharing
                </Button>
              </CardContent>
            </Card>
          </Link>

          <Link href="/receive">
            <Card className="group hover:scale-105 transition-all duration-300 cursor-pointer border-0 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 backdrop-blur-sm hover:from-emerald-500/30 hover:to-teal-500/30">
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Download className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-2xl text-white">Receive Files</CardTitle>
                <CardDescription className="text-slate-300">
                  Join a sharing room to download files
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-slate-400 mb-4">
                  Enter a 6-digit code or scan QR to connect
                </p>
                <Button size="lg" className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600">
                  Join Room
                </Button>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Demo Link */}
        <div className="text-center mb-8">
          <Link href="/demo">
            <Button variant="outline" size="lg" className="border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-white">
              <Zap className="w-4 h-4 mr-2" />
              View Demo & Status
            </Button>
          </Link>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          <Card className="border-0 bg-slate-800/50 backdrop-blur-sm">
            <CardHeader className="text-center">
              <div className="mx-auto w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center mb-3">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="text-white">Privacy First</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-slate-400">
                No files stored on servers. Direct P2P transfer with end-to-end encryption.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 bg-slate-800/50 backdrop-blur-sm">
            <CardHeader className="text-center">
              <div className="mx-auto w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center mb-3">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="text-white">Lightning Fast</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-slate-400">
                WebRTC P2P connection with optional TURN relay for maximum compatibility.
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 bg-slate-800/50 backdrop-blur-sm">
            <CardHeader className="text-center">
              <div className="mx-auto w-12 h-12 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center mb-3">
                <Smartphone className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="text-white">Cross-Platform</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-slate-400">
                Works on desktop and mobile browsers. No app installation required.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
