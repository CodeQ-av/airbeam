"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Download, QrCode, Camera, File, FileText, Check, X } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "next/navigation";

interface IncomingFile {
  id: string;
  name: string;
  size: number;
  type: string;
  selected: boolean;
  progress: number;
  status: 'pending' | 'downloading' | 'completed' | 'error';
}

export default function ReceivePage() {
  const searchParams = useSearchParams();
  const [roomCode, setRoomCode] = useState<string>('');
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'connecting' | 'connected' | 'error'>('idle');
  const [incomingFiles, setIncomingFiles] = useState<IncomingFile[]>([]);
  const [showScanner, setShowScanner] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Check for room code in URL params
  useEffect(() => {
    const code = searchParams.get('code');
    if (code && code.length === 6) {
      setRoomCode(code);
      handleJoinRoom(code);
    }
  }, [searchParams]);

  const handleJoinRoom = useCallback((code: string) => {
    if (code.length !== 6) return;
    
    setConnectionStatus('connecting');
    
    // Simulate connection process
    setTimeout(() => {
      setConnectionStatus('connected');
      setIsConnected(true);
      
      // Simulate incoming files (in real app, this would come from WebRTC)
      const mockFiles: IncomingFile[] = [
        {
          id: '1',
          name: 'document.pdf',
          size: 2048576, // 2MB
          type: 'application/pdf',
          selected: true,
          progress: 0,
          status: 'pending'
        },
        {
          id: '2',
          name: 'image.jpg',
          size: 1048576, // 1MB
          type: 'image/jpeg',
          selected: true,
          progress: 0,
          status: 'pending'
        }
      ];
      
      setIncomingFiles(mockFiles);
    }, 2000);
  }, []);

  const handleCodeChange = useCallback((index: number, value: string) => {
    if (value.length > 1) return; // Only allow single digit
    
    const newCode = roomCode.split('');
    newCode[index] = value;
    const updatedCode = newCode.join('');
    setRoomCode(updatedCode);
    
    // Auto-advance to next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
    
    // Auto-join when code is complete
    if (updatedCode.length === 6 && !isNaN(Number(updatedCode))) {
      handleJoinRoom(updatedCode);
    }
  }, [roomCode, handleJoinRoom]);

  const handleKeyDown = useCallback((index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !roomCode[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }, [roomCode]);

  const toggleFileSelection = useCallback((fileId: string) => {
    setIncomingFiles(prev => 
      prev.map(file => 
        file.id === fileId 
          ? { ...file, selected: !file.selected }
          : file
      )
    );
  }, []);

  const acceptFiles = useCallback(() => {
    const selectedFiles = incomingFiles.filter(file => file.selected);
    if (selectedFiles.length === 0) return;
    
    // Simulate download process
    setIncomingFiles(prev => 
      prev.map(file => 
        file.selected 
          ? { ...file, status: 'downloading' as const }
          : file
      )
    );
    
    // Simulate progress updates
    selectedFiles.forEach((file, index) => {
      const interval = setInterval(() => {
        setIncomingFiles(prev => 
          prev.map(f => {
            if (f.id === file.id && f.status === 'downloading') {
              const newProgress = Math.min(f.progress + Math.random() * 20, 100);
              if (newProgress >= 100) {
                clearInterval(interval);
                return { ...f, progress: 100, status: 'completed' as const };
              }
              return { ...f, progress: newProgress };
            }
            return f;
          })
        );
      }, 200);
    });
  }, [incomingFiles]);

  const declineFiles = useCallback(() => {
    setIncomingFiles([]);
    setIsConnected(false);
    setConnectionStatus('idle');
    setRoomCode('');
  }, []);

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) {
      return <File className="w-5 h-5 text-emerald-400" />;
    }
    return <FileText className="w-5 h-5 text-blue-400" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center mb-8">
          <Link href="/">
            <Button variant="ghost" size="sm" className="text-slate-300 hover:text-white">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-white ml-4">Receive Files</h1>
        </div>

        <div className="max-w-2xl mx-auto space-y-6">
          {/* Room Code Entry */}
          {!isConnected && (
            <Card className="border-0 bg-slate-800/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <QrCode className="w-5 h-5 mr-2" />
                  Join Sharing Room
                </CardTitle>
                <CardDescription className="text-slate-300">
                  Enter the 6-digit code or scan the QR code to connect
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* 6-Digit Code Input */}
                <div className="text-center">
                  <p className="text-slate-300 text-sm mb-4">Room Code</p>
                  <div className="flex justify-center space-x-3 mb-6">
                    {Array.from({ length: 6 }, (_, index) => (
                      <Input
                        key={index}
                        ref={el => inputRefs.current[index] = el}
                        type="text"
                        maxLength={1}
                        value={roomCode[index] || ''}
                        onChange={(e) => handleCodeChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        className="w-14 h-14 text-center text-2xl font-bold border-2 border-slate-600 bg-slate-700 text-white focus:border-emerald-500 focus:ring-emerald-500"
                        placeholder=""
                      />
                    ))}
                  </div>
                  
                  <Button
                    onClick={() => handleJoinRoom(roomCode)}
                    disabled={roomCode.length !== 6}
                    size="lg"
                    className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:opacity-50"
                  >
                    Join Room
                  </Button>
                </div>

                {/* QR Scanner Option */}
                <div className="text-center">
                  <div className="border-t border-slate-600 pt-6">
                    <p className="text-slate-400 text-sm mb-3">Or scan QR code</p>
                    <Button
                      variant="outline"
                      onClick={() => setShowScanner(true)}
                      className="border-slate-600 text-slate-300 hover:bg-slate-700"
                    >
                      <Camera className="w-4 h-4 mr-2" />
                      Open Scanner
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Connection Status */}
          {connectionStatus === 'connecting' && (
            <Card className="border-0 bg-slate-800/50 backdrop-blur-sm">
              <CardContent className="text-center py-8">
                <div className="animate-spin w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-white text-lg">Connecting to room...</p>
                <p className="text-slate-400">Establishing P2P connection</p>
              </CardContent>
            </Card>
          )}

          {/* Incoming Files */}
          {isConnected && incomingFiles.length > 0 && (
            <Card className="border-0 bg-slate-800/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Download className="w-5 h-5 mr-2" />
                  Incoming Files
                </CardTitle>
                <CardDescription className="text-slate-300">
                  Select files to download
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {incomingFiles.map((file) => (
                  <motion.div
                    key={file.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between p-4 bg-slate-700/50 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={file.selected}
                        onChange={() => toggleFileSelection(file.id)}
                        className="w-4 h-4 text-emerald-500 bg-slate-700 border-slate-600 rounded focus:ring-emerald-500"
                      />
                      <div className="w-10 h-10 bg-slate-600 rounded flex items-center justify-center">
                        {getFileIcon(file.type)}
                      </div>
                      <div>
                        <p className="text-white text-sm font-medium">{file.name}</p>
                        <p className="text-slate-400 text-xs">{formatFileSize(file.size)}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      {file.status === 'downloading' && (
                        <div className="w-24">
                          <Progress value={file.progress} className="h-2" />
                        </div>
                      )}
                      {file.status === 'completed' && (
                        <div className="flex items-center text-emerald-400">
                          <Check className="w-4 h-4 mr-1" />
                          <span className="text-sm">Done</span>
                        </div>
                      )}
                      {file.status === 'error' && (
                        <div className="flex items-center text-red-400">
                          <X className="w-4 h-4 mr-1" />
                          <span className="text-sm">Error</span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
                
                {/* Action Buttons */}
                <div className="flex space-x-3 pt-4">
                  <Button
                    onClick={acceptFiles}
                    disabled={!incomingFiles.some(f => f.selected)}
                    size="lg"
                    className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:opacity-50"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download Selected
                  </Button>
                  <Button
                    onClick={declineFiles}
                    variant="outline"
                    size="lg"
                    className="border-slate-600 text-slate-300 hover:bg-slate-700"
                  >
                    Decline All
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* QR Scanner Modal */}
          {showScanner && (
            <Card className="border-0 bg-slate-800/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white flex items-center justify-between">
                  <span className="flex items-center">
                    <Camera className="w-5 h-5 mr-2" />
                    QR Scanner
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowScanner(false)}
                    className="text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center py-8">
                <div className="bg-slate-700 w-64 h-64 mx-auto rounded-lg flex items-center justify-center mb-4">
                  <div className="text-center">
                    <Camera className="w-16 h-16 text-slate-500 mx-auto mb-2" />
                    <p className="text-slate-400 text-sm">Camera Access</p>
                    <p className="text-slate-500 text-xs">(QR scanning coming soon)</p>
                  </div>
                </div>
                <p className="text-slate-300">
                  Point your camera at the QR code to automatically join the room
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
