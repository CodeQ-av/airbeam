"use client";

import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Upload, X, Copy, QrCode, Send as SendIcon, File, FileText } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import QRCode from "@/components/QRCode";

interface FileItem {
  id: string;
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  speed?: number;
  eta?: number;
}

export default function SendPage() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [roomCode, setRoomCode] = useState<string>('');
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'connecting' | 'connected' | 'error'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    addFiles(droppedFiles);
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    addFiles(selectedFiles);
  }, []);

  const addFiles = useCallback((newFiles: File[]) => {
    const fileItems: FileItem[] = newFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      progress: 0,
      status: 'pending'
    }));
    
    setFiles(prev => [...prev, ...fileItems]);
    
    // Generate room code when first file is added
    if (files.length === 0) {
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setRoomCode(code);
      setConnectionStatus('connecting');
    }
  }, [files.length]);

  const removeFile = useCallback((id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
    
    // Clear room code if no files
    if (files.length === 1) {
      setRoomCode('');
      setConnectionStatus('idle');
      setIsConnected(false);
    }
  }, [files.length]);

  const copyRoomCode = useCallback(() => {
    navigator.clipboard.writeText(roomCode);
    // You could add a toast notification here
  }, [roomCode]);

  const copyRoomLink = useCallback(() => {
    const link = `${window.location.origin}/receive?code=${roomCode}`;
    navigator.clipboard.writeText(link);
    // You could add a toast notification here
  }, [roomCode]);

  const totalSize = files.reduce((acc, file) => acc + file.file.size, 0);
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center mb-8">
          <Link href="/">
            <Button variant="ghost" size="sm" className="text-slate-300 hover:text-white">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-white ml-4">Send Files</h1>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* File Upload Area */}
          <div className="space-y-6">
            <Card className="border-0 bg-slate-800/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Upload className="w-5 h-5 mr-2" />
                  Upload Files
                </CardTitle>
                <CardDescription className="text-slate-300">
                  Drag & drop files here or click to browse
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                    isDragOver 
                      ? 'border-indigo-400 bg-indigo-500/10' 
                      : 'border-slate-600 hover:border-slate-500'
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <Upload className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-300 mb-2">
                    Drop files here or{' '}
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="text-indigo-400 hover:text-indigo-300 underline"
                    >
                      browse files
                    </button>
                  </p>
                  <p className="text-sm text-slate-500">
                    Supports any file type up to 4GB
                  </p>
                </div>
                
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </CardContent>
            </Card>

            {/* File List */}
            {files.length > 0 && (
              <Card className="border-0 bg-slate-800/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-white">Files to Send</CardTitle>
                  <CardDescription className="text-slate-300">
                    {files.length} file{files.length !== 1 ? 's' : ''} • {formatFileSize(totalSize)}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {files.map((fileItem) => (
                    <motion.div
                      key={fileItem.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-indigo-500/20 rounded flex items-center justify-center">
                          {fileItem.file.type.startsWith('image/') ? (
                            <File className="w-4 h-4 text-indigo-400" />
                          ) : (
                            <FileText className="w-4 h-4 text-indigo-400" />
                          )}
                        </div>
                        <div>
                          <p className="text-white text-sm font-medium">{fileItem.file.name}</p>
                          <p className="text-slate-400 text-xs">{formatFileSize(fileItem.file.size)}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {fileItem.status === 'uploading' && (
                          <Progress value={fileItem.progress} className="w-20" />
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFile(fileItem.id)}
                          className="text-slate-400 hover:text-red-400"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Pairing Area */}
          <div className="space-y-6">
            {roomCode ? (
              <Card className="border-0 bg-slate-800/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <QrCode className="w-5 h-5 mr-2" />
                    Pairing Code
                  </CardTitle>
                  <CardDescription className="text-slate-300">
                    Share this code with the receiver to connect
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* QR Code */}
                  <div className="bg-white p-4 rounded-lg">
                    <QRCode 
                      value={`${window.location.origin}/receive?code=${roomCode}`}
                      size={180}
                      className="mx-auto"
                    />
                  </div>

                  {/* 6-Digit Code */}
                  <div className="text-center">
                    <p className="text-slate-300 text-sm mb-2">Room Code</p>
                    <div className="flex justify-center space-x-2 mb-4">
                      {roomCode.split('').map((digit, index) => (
                        <div
                          key={index}
                          className="w-12 h-12 bg-indigo-500 text-white text-2xl font-bold rounded-lg flex items-center justify-center"
                        >
                          {digit}
                        </div>
                      ))}
                    </div>
                    <Button
                      onClick={copyRoomCode}
                      variant="outline"
                      size="sm"
                      className="mr-2"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Copy Code
                    </Button>
                    <Button
                      onClick={copyRoomLink}
                      variant="outline"
                      size="sm"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Copy Link
                    </Button>
                  </div>

                  {/* Connection Status */}
                  <div className="text-center">
                    <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
                      connectionStatus === 'connected' 
                        ? 'bg-green-500/20 text-green-400' 
                        : connectionStatus === 'connecting'
                        ? 'bg-yellow-500/20 text-yellow-400'
                        : 'bg-slate-500/20 text-slate-400'
                    }`}>
                      <div className={`w-2 h-2 rounded-full mr-2 ${
                        connectionStatus === 'connected' 
                          ? 'bg-green-400' 
                          : connectionStatus === 'connecting'
                          ? 'bg-yellow-400'
                          : 'bg-slate-400'
                      }`} />
                      {connectionStatus === 'connected' 
                        ? 'Connected' 
                        : connectionStatus === 'connecting'
                        ? 'Waiting for receiver...'
                        : 'Ready to connect'
                      }
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-0 bg-slate-800/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-white">Ready to Send</CardTitle>
                  <CardDescription className="text-slate-300">
                    Add files to create a sharing room
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-center py-8">
                  <Upload className="w-16 h-16 text-slate-500 mx-auto mb-4" />
                  <p className="text-slate-400">
                    Drag and drop files here or use the file picker
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Transfer Progress */}
            {isConnected && files.length > 0 && (
              <Card className="border-0 bg-slate-800/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-white">Transfer Progress</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {files.map((fileItem) => (
                      <div key={fileItem.id} className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-300">{fileItem.file.name}</span>
                          <span className="text-slate-400">{fileItem.progress}%</span>
                        </div>
                        <Progress value={fileItem.progress} />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
