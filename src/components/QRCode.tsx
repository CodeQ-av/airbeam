"use client";

import { useEffect, useRef } from 'react';
import QRCodeStyling from 'qr-code-styling';

interface QRCodeProps {
  value: string;
  size?: number;
  className?: string;
}

export default function QRCode({ value, size = 200, className = '' }: QRCodeProps) {
  const qrRef = useRef<HTMLDivElement>(null);
  const qrCodeRef = useRef<QRCodeStyling | null>(null);

  useEffect(() => {
    if (!qrRef.current) return;

    // Create QR code instance
    const qrCode = new QRCodeStyling({
      width: size,
      height: size,
      type: 'svg',
      data: value,
      margin: 10,
      qrOptions: {
        typeNumber: 0,
        mode: 'Byte',
        errorCorrectionLevel: 'M'
      },
      imageOptions: {
        hideBackgroundDots: true,
        imageSize: 0.4,
        margin: 0
      },
      dotsOptions: {
        type: 'rounded',
        color: '#6366f1',
        gradient: {
          type: 'linear',
          rotation: 0,
          colorStops: [
            { offset: 0, color: '#6366f1' },
            { offset: 1, color: '#8b5cf6' }
          ]
        }
      },
      backgroundOptions: {
        color: '#ffffff'
      },
      image: undefined
    });

    qrCodeRef.current = qrCode;
    qrCode.append(qrRef.current);

    return () => {
      if (qrRef.current && qrCodeRef.current) {
        qrRef.current.innerHTML = '';
      }
    };
  }, [value, size]);

  useEffect(() => {
    if (qrCodeRef.current) {
      qrCodeRef.current.update({ data: value });
    }
  }, [value]);

  return (
    <div 
      ref={qrRef} 
      className={`flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
