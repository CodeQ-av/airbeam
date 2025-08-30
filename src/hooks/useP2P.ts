import { useRef, useState, useCallback, useEffect } from 'react';

export interface P2PStatus {
  status: 'idle' | 'connecting' | 'connected' | 'error';
  progress: number;
  speed: number;
  eta: number;
}

export interface FileTransfer {
  id: string;
  name: string;
  size: number;
  progress: number;
  status: 'pending' | 'transferring' | 'completed' | 'error';
  speed: number;
  eta: number;
}

export interface P2PConfig {
  signalingUrl: string;
  iceServers?: RTCIceServer[];
  chunkSize?: number;
}

export function useP2P(config: P2PConfig) {
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const dcRef = useRef<RTCDataChannel | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const [status, setStatus] = useState<P2PStatus['status']>('idle');
  const [transfers, setTransfers] = useState<FileTransfer[]>([]);
  const [roomId, setRoomId] = useState<string>('');
  const [error, setError] = useState<string>('');

  const defaultIceServers: RTCIceServer[] = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ];

  const iceServers = config.iceServers || defaultIceServers;
  const chunkSize = config.chunkSize || 64 * 1024; // 64KB chunks

  // Cleanup function
  const cleanup = useCallback(() => {
    if (dcRef.current) {
      dcRef.current.close();
      dcRef.current = null;
    }
    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setStatus('idle');
    setError('');
  }, []);

  // Create sender (file sharer)
  const createSender = useCallback(async (files: File[]) => {
    try {
      setStatus('connecting');
      setError('');

      // Initialize file transfers
      const fileTransfers: FileTransfer[] = files.map(file => ({
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        size: file.size,
        progress: 0,
        status: 'pending',
        speed: 0,
        eta: 0
      }));
      setTransfers(fileTransfers);

      // Create WebSocket connection
      const ws = new WebSocket(config.signalingUrl);
      wsRef.current = ws;

      await new Promise<void>((resolve, reject) => {
        ws.onopen = () => resolve();
        ws.onerror = () => reject(new Error('WebSocket connection failed'));
        setTimeout(() => reject(new Error('WebSocket connection timeout')), 10000);
      });

      // Create room
      ws.send(JSON.stringify({ type: 'create' }));

      // Handle signaling messages
      ws.onmessage = async (event) => {
        try {
          const message = JSON.parse(event.data);
          
          switch (message.type) {
            case 'created':
              setRoomId(message.roomId);
              break;
              
            case 'peer-joined':
              // Receiver joined, create offer
              if (pcRef.current) {
                const offer = await pcRef.current.createOffer();
                await pcRef.current.setLocalDescription(offer);
                ws.send(JSON.stringify({
                  type: 'offer',
                  roomId: message.roomId,
                  payload: offer
                }));
              }
              break;
              
            case 'answer':
              if (pcRef.current) {
                await pcRef.current.setRemoteDescription(new RTCSessionDescription(message.payload));
              }
              break;
              
            case 'ice':
              if (pcRef.current) {
                await pcRef.current.addIceCandidate(new RTCIceCandidate(message.payload));
              }
              break;
              
            case 'peer-left':
              setStatus('error');
              setError('Receiver disconnected');
              break;
          }
        } catch (err) {
          console.error('Error parsing signaling message:', err);
        }
      };

      // Create RTCPeerConnection
      const pc = new RTCPeerConnection({ iceServers });
      pcRef.current = pc;

      // Create DataChannel
      const dc = pc.createDataChannel('files', {
        ordered: true,
        maxRetransmits: 3
      });
      dcRef.current = dc;

      // Handle DataChannel events
      dc.onopen = () => {
        setStatus('connected');
        // Start sending files
        sendFiles(files, dc);
      };

      dc.onclose = () => {
        setStatus('error');
        setError('Data channel closed');
      };

      dc.onerror = () => {
        setStatus('error');
        setError('Data channel error');
      };

      // Handle ICE candidates
      pc.onicecandidate = (event) => {
        if (event.candidate && ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({
            type: 'ice',
            roomId: roomId,
            payload: event.candidate
          }));
        }
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'connected') {
          setStatus('connected');
        } else if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
          setStatus('error');
          setError('Connection failed');
        }
      };

    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Failed to create sender');
    }
  }, [config.signalingUrl, iceServers, roomId]);

  // Join as receiver
  const joinReceiver = useCallback(async (code: string) => {
    try {
      setStatus('connecting');
      setError('');

      // Create WebSocket connection
      const ws = new WebSocket(config.signalingUrl);
      wsRef.current = ws;

      await new Promise<void>((resolve, reject) => {
        ws.onopen = () => resolve();
        ws.onerror = () => reject(new Error('WebSocket connection failed'));
        setTimeout(() => reject(new Error('WebSocket connection timeout')), 10000);
      });

      // Join room
      ws.send(JSON.stringify({ type: 'join', roomId: code }));
      setRoomId(code);

      // Create RTCPeerConnection
      const pc = new RTCPeerConnection({ iceServers });
      pcRef.current = pc;

      // Handle incoming DataChannel
      pc.ondatachannel = (event) => {
        const dc = event.channel;
        dcRef.current = dc;

        dc.onopen = () => {
          setStatus('connected');
        };

        dc.onmessage = (event) => {
          handleIncomingFileData(event.data);
        };

        dc.onclose = () => {
          setStatus('error');
          setError('Data channel closed');
        };

        dc.onerror = () => {
          setStatus('error');
          setError('Data channel error');
        };
      };

      // Handle signaling messages
      ws.onmessage = async (event) => {
        try {
          const message = JSON.parse(event.data);
          
          switch (message.type) {
            case 'joined':
              break;
              
            case 'offer':
              if (pcRef.current) {
                await pcRef.current.setRemoteDescription(new RTCSessionDescription(message.payload));
                const answer = await pcRef.current.createAnswer();
                await pcRef.current.setLocalDescription(answer);
                ws.send(JSON.stringify({
                  type: 'answer',
                  roomId: code,
                  payload: answer
                }));
              }
              break;
              
            case 'ice':
              if (pcRef.current) {
                await pcRef.current.addIceCandidate(new RTCIceCandidate(message.payload));
              }
              break;
              
            case 'peer-left':
              setStatus('error');
              setError('Sender disconnected');
              break;
          }
        } catch (err) {
          console.error('Error parsing signaling message:', err);
        }
      };

      // Handle ICE candidates
      pc.onicecandidate = (event) => {
        if (event.candidate && ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({
            type: 'ice',
            roomId: code,
            payload: event.candidate
          }));
        }
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'connected') {
          setStatus('connected');
        } else if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
          setStatus('error');
          setError('Connection failed');
        }
      };

    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Failed to join room');
    }
  }, [config.signalingUrl, iceServers]);

  // Send files over DataChannel
  const sendFiles = useCallback(async (files: File[], dc: RTCDataChannel) => {
    for (const file of files) {
      try {
        // Send file metadata
        const metadata = {
          type: 'file-start',
          name: file.name,
          size: file.size,
          mimeType: file.type
        };
        dc.send(JSON.stringify(metadata));

        // Update transfer status
        setTransfers(prev => 
          prev.map(t => 
            t.name === file.name 
              ? { ...t, status: 'transferring' as const }
              : t
          )
        );

        // Send file in chunks
        const reader = file.stream().getReader();
        let offset = 0;
        const startTime = Date.now();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          // Send chunks
          for (let i = 0; i < value.byteLength; i += chunkSize) {
            const chunk = value.slice(i, Math.min(i + chunkSize, value.byteLength));
            dc.send(chunk);
            
            offset += chunk.byteLength;
            const progress = (offset / file.size) * 100;
            
            // Calculate speed and ETA
            const elapsed = (Date.now() - startTime) / 1000;
            const speed = offset / elapsed;
            const eta = (file.size - offset) / speed;

            // Update transfer progress
            setTransfers(prev => 
              prev.map(t => 
                t.name === file.name 
                  ? { 
                      ...t, 
                      progress: Math.round(progress),
                      speed: Math.round(speed),
                      eta: Math.round(eta)
                    }
                  : t
              )
            );

            // Wait for buffer to clear (backpressure control)
            await waitForBuffer(dc);
          }
        }

        // Send file completion signal
        dc.send(JSON.stringify({ type: 'file-complete', name: file.name }));

        // Update transfer status
        setTransfers(prev => 
          prev.map(t => 
            t.name === file.name 
              ? { ...t, status: 'completed' as const }
              : t
          )
        );

      } catch (err) {
        console.error('Error sending file:', file.name, err);
        setTransfers(prev => 
          prev.map(t => 
            t.name === file.name 
              ? { ...t, status: 'error' as const }
              : t
          )
        );
      }
    }
  }, [chunkSize]);

  // Handle incoming file data
  const handleIncomingFileData = useCallback((data: any) => {
    if (typeof data === 'string') {
      try {
        const message = JSON.parse(data);
        
        if (message.type === 'file-start') {
          // New file starting
          const newTransfer: FileTransfer = {
            id: Math.random().toString(36).substr(2, 9),
            name: message.name,
            size: message.size,
            progress: 0,
            status: 'pending',
            speed: 0,
            eta: 0
          };
          setTransfers(prev => [...prev, newTransfer]);
        }
      } catch (err) {
        console.error('Error parsing file metadata:', err);
      }
    } else {
      // Binary data - file chunk
      // In a real implementation, you'd reassemble the file here
      console.log('Received file chunk:', data.byteLength, 'bytes');
    }
  }, []);

  // Wait for DataChannel buffer to clear
  const waitForBuffer = useCallback((dc: RTCDataChannel): Promise<void> => {
    return new Promise((resolve) => {
      const check = () => {
        if (dc.bufferedAmount < 1024 * 1024) { // 1MB threshold
          resolve();
        } else {
          setTimeout(check, 10);
        }
      };
      check();
    });
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  return {
    status,
    transfers,
    roomId,
    error,
    createSender,
    joinReceiver,
    cleanup
  };
}
